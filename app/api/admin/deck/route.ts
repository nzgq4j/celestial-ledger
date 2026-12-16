import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  BlueskyError,
  MAX_ALT,
  MAX_IMAGE_BYTES,
  errorCode,
  serviceUrl,
  textProblem,
} from "@/lib/bluesky";
import {
  ACCOUNT_COLUMNS,
  ACTIONS,
  MEDIA_BUCKET,
  REPORT_REASONS,
  act,
  addAccount,
  claimPost,
  finishSend,
  imagePaths,
  linkCard,
  nextPostAt,
  readColumn,
  readProfile,
  readThread,
  removeAccount,
  removeMedia,
  resolveSource,
  typeahead,
  type PostRow,
} from "@/lib/bluedeck";
import { AT_URI, CID, Column, Columns } from "@/lib/bluedeck-views";
import type { Json } from "@/lib/supabase/database.types";
import { appJson, appPreflight, authenticateRequest } from "@/lib/request-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const OPTIONS = appPreflight;

// BlueDeck for administrators (public.admin_roles, role site_admin), used by the deck at /deck.
// Every request checks the role on the server, and every read and action names the deck account it
// is made as (bound to that account's DID by its stored session). One POST with an action:
//   bootstrap                 accounts, this administrator's decks, the switches
//   addAccount                { identifier, password, service? }: the app password is used once, never stored
//   removeAccount             { account }: signs out, removes the account with its drafts and scheduled posts
//   saveDeck / deleteDeck     { id?, name, position, columns } / { id }: decks follow the administrator
//   read                      { column, cursor? }: one page of a column, as its account
//   thread / profile          { account, uri } / { account, actor }
//   resolve                   { account, link }: a pasted custom feed or list address, checked and named
//   typeahead                 { account, q }: accounts for @mentions
//   card                      { url }: a link card from Bluesky's card service
//   act                       { account, action, uri?, cid?, did?, record?, reason?, details? }
//   upload                    { data (base64), mime, width, height }: an image (at most 1 MB) for a post
//   send                      a post now (text, images, reply or quote, link card); top-level posts
//                             keep the 15-minute rule per account
//   saveDraft / schedule      the same fields, kept as a draft or scheduled for { scheduledAt, timeZone }
//   sendNow                   { id }: a draft or scheduled post now (the same rule)
//   resend                    { id }: a post that needs attention, after the administrator checked it
//                             was not published
//   unschedule / remove       { id }: back to drafts / delete a draft, failure or receipt
//   outbox                    { account? }: drafts, scheduled posts, receipts and failures
//   settings                  { writesPaused?, dispatchPaused? }

const uuid = z.uuid();
const atUri = z.string().regex(AT_URI);
const ref = z.object({ uri: atUri, cid: z.string().regex(CID) }).strict();
const image = z
  .object({
    path: z.string().regex(/^tmp\/[a-f0-9-]{36}\.(jpg|png)$/),
    alt: z.string().max(MAX_ALT).default(""),
    mime: z.enum(["image/jpeg", "image/png"]),
    width: z.number().int().min(1).max(20000),
    height: z.number().int().min(1).max(20000),
  })
  .strict();
const postFields = {
  account: uuid,
  text: z.string().max(3000).default(""),
  langs: z
    .array(z.string().regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/))
    .max(3)
    .default([]),
  images: z.array(image).max(4).default([]),
  reply: z.object({ root: ref, parent: ref }).strict().nullable().default(null),
  quote: ref.nullable().default(null),
  linkCard: z
    .object({
      uri: z.url().max(2000),
      title: z.string().max(300),
      description: z.string().max(1000),
      image: z.url().max(2000).nullable(),
    })
    .strict()
    .nullable()
    .default(null),
};
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("bootstrap") }).strict(),
  z
    .object({
      action: z.literal("addAccount"),
      identifier: z.string().trim().min(1).max(254),
      password: z.string().min(1).max(256),
      service: z.string().max(200).optional(),
    })
    .strict(),
  z.object({ action: z.literal("removeAccount"), account: uuid }).strict(),
  z
    .object({
      action: z.literal("saveDeck"),
      id: uuid.optional(),
      name: z.string().trim().min(1).max(60),
      position: z.number().int().min(0).max(100),
      columns: Columns,
    })
    .strict(),
  z.object({ action: z.literal("deleteDeck"), id: uuid }).strict(),
  z
    .object({
      action: z.literal("read"),
      column: Column,
      cursor: z.string().max(2000).optional(),
    })
    .strict(),
  z.object({ action: z.literal("thread"), account: uuid, uri: atUri }).strict(),
  z
    .object({
      action: z.literal("profile"),
      account: uuid,
      actor: z.string().trim().min(1).max(253),
    })
    .strict(),
  z
    .object({
      action: z.literal("resolve"),
      account: uuid,
      link: z.string().trim().min(1).max(500),
    })
    .strict(),
  z
    .object({
      action: z.literal("typeahead"),
      account: uuid,
      q: z.string().trim().min(1).max(100),
    })
    .strict(),
  z.object({ action: z.literal("card"), url: z.url().max(2000) }).strict(),
  z
    .object({
      action: z.literal("act"),
      account: uuid,
      kind: z.enum(ACTIONS),
      uri: atUri.optional(),
      cid: z.string().regex(CID).optional(),
      did: z.string().max(300).optional(),
      record: atUri.optional(),
      reason: z.enum(REPORT_REASONS).optional(),
      details: z.string().max(2000).optional(),
    })
    .strict(),
  z
    .object({
      action: z.literal("upload"),
      data: z.string().max(1_400_000),
      mime: z.enum(["image/jpeg", "image/png"]),
      width: z.number().int().min(1).max(20000),
      height: z.number().int().min(1).max(20000),
    })
    .strict(),
  z.object({ action: z.literal("send"), ...postFields }).strict(),
  z
    .object({
      action: z.literal("saveDraft"),
      id: uuid.optional(),
      ...postFields,
    })
    .strict(),
  z
    .object({
      action: z.literal("schedule"),
      id: uuid.optional(),
      ...postFields,
      scheduledAt: z.iso.datetime({ offset: true }),
      timeZone: z.string().min(1).max(64),
    })
    .strict(),
  z.object({ action: z.literal("sendNow"), id: uuid }).strict(),
  z.object({ action: z.literal("resend"), id: uuid }).strict(),
  z.object({ action: z.literal("unschedule"), id: uuid }).strict(),
  z.object({ action: z.literal("remove"), id: uuid }).strict(),
  z.object({ action: z.literal("outbox"), account: uuid.optional() }).strict(),
  z
    .object({
      action: z.literal("settings"),
      writesPaused: z.boolean().optional(),
      dispatchPaused: z.boolean().optional(),
    })
    .strict(),
]);

const POST_COLUMNS =
  "id, account_id, status, text, langs, images, reply, quote, link_card, scheduled_at, time_zone, post_uri, post_url, published_at, error, created_at, updated_at";

/** A known time zone name (as the browser lists them). */
function validZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const fail = (code: string, error: string, status: number, extra = {}) =>
    appJson(request, { code, error, ...extra }, status);
  const auth = await authenticateRequest(request);
  if (!auth.ok)
    return fail(auth.code.toUpperCase(), "Sign in first.", auth.status);
  const db = createAdminClient();
  const { data: role } = await db
    .from("admin_roles")
    .select("role")
    .eq("user_id", auth.user.userId)
    .maybeSingle();
  if (role?.role !== "site_admin")
    return fail("FORBIDDEN", "Administrators only.", 403);

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("INVALID", "Invalid request.", 400);
  const body = parsed.data;
  const me = auth.user.userId;
  const ok = (data: unknown) => appJson(request, data);
  const bluesky = (e: unknown) => {
    const code = errorCode(e);
    const own = e instanceof BlueskyError ? e.code : "";
    return fail(
      code === "failed" && own ? own.toUpperCase() : code.toUpperCase(),
      code === "not_connected" || code === "expired"
        ? "This account needs to be signed in again."
        : code === "rate_limited"
          ? "Bluesky is limiting requests. Try again in a minute."
          : code === "unreachable"
            ? "Bluesky could not be reached."
            : own === "bad_actor"
              ? "No Bluesky account has that handle. Change it in the column's settings (⚙)."
              : "Bluesky did not accept that.",
      code === "not_connected" || code === "expired" ? 409 : 502,
    );
  };
  const settings = async () =>
    (
      await db
        .from("atlas_deck_settings")
        .select("writes_paused, dispatch_paused")
        .eq("id", 1)
        .maybeSingle()
    ).data ?? { writes_paused: false, dispatch_paused: false };
  const writesPaused = async () => (await settings()).writes_paused;
  const paused = () =>
    fail(
      "PAUSED",
      "New posts and actions are paused in BlueDeck settings.",
      409,
    );
  const accountExists = async (id: string) =>
    !!(
      await db
        .from("atlas_deck_accounts")
        .select("id")
        .eq("id", id)
        .maybeSingle()
    ).data;
  /** The stored fields of a post from the request (images only from this deck's uploads). */
  const rowFields = (b: z.infer<z.ZodObject<typeof postFields>>) => ({
    account_id: b.account,
    text: b.text,
    langs: b.langs,
    images: b.images as unknown as Json,
    reply: b.reply as unknown as Json,
    quote: b.quote as unknown as Json,
    link_card:
      b.images.length || b.quote ? null : (b.linkCard as unknown as Json),
    updated_at: new Date().toISOString(),
  });
  const postable = (b: { text: string; images: unknown }) => {
    const p = textProblem(b.text);
    const hasImages = Array.isArray(b.images) && b.images.length > 0;
    return p === "too_long" || (p === "empty" && !hasImages) ? p : null;
  };
  const gap = async (account: string) => {
    const next = (await nextPostAt(db, account)) ?? new Date().toISOString();
    return fail(
      "GAP",
      `This account posted less than 15 minutes ago. The next post can go at ${next.slice(11, 16)} UTC.`,
      409,
      { nextAt: next },
    );
  };
  const editable = async (id: string, statuses: string[]) => {
    const { data } = await db
      .from("atlas_deck_posts")
      .select(POST_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    return data && statuses.includes(data.status) ? data : null;
  };

  try {
    switch (body.action) {
      case "bootstrap": {
        const [{ data: accounts }, { data: decks }, s, { data: atlas }] =
          await Promise.all([
            db
              .from("atlas_deck_accounts")
              .select(ACCOUNT_COLUMNS)
              .order("created_at"),
            db
              .from("atlas_deck_decks")
              .select("id, name, position, columns, updated_at")
              .eq("owner", me)
              .order("position"),
            settings(),
            db
              .from("atlas_bluesky_settings")
              .select("account_did")
              .eq("id", 1)
              .maybeSingle(),
          ]);
        return ok({
          accounts: accounts ?? [],
          decks: (decks ?? []).map((d) => ({
            ...d,
            columns: Columns.safeParse(d.columns).data ?? [],
          })),
          writesPaused: s.writes_paused,
          dispatchPaused: s.dispatch_paused,
          postingDid: atlas?.account_did ?? null,
        });
      }
      case "addAccount": {
        const service = serviceUrl(body.service);
        if (!service)
          return fail("BAD_SERVICE", "Invalid server address.", 400);
        const { count } = await db
          .from("atlas_deck_accounts")
          .select("id", { count: "exact", head: true });
        if ((count ?? 0) >= 20)
          return fail("TOO_MANY", "BlueDeck holds at most 20 accounts.", 409);
        try {
          const account = await addAccount(
            db,
            body.identifier.replace(/^@/, ""),
            body.password,
            service,
            me,
          );
          return ok({ account });
        } catch (e) {
          const code = errorCode(e);
          return fail(
            code.toUpperCase(),
            code === "wrong_password"
              ? "That handle and app password did not sign in."
              : code === "two_factor"
                ? "Use an app password; two-factor codes are not supported here."
                : "Could not sign in to Bluesky.",
            code === "wrong_password" || code === "two_factor" ? 401 : 502,
          );
        }
      }
      case "removeAccount":
        await removeAccount(db, body.account);
        return ok({ ok: true });
      case "saveDeck": {
        const row = {
          owner: me,
          name: body.name,
          position: body.position,
          columns: body.columns as unknown as Json,
          updated_at: new Date().toISOString(),
        };
        if (body.id) {
          const { data } = await db
            .from("atlas_deck_decks")
            .update(row)
            .eq("id", body.id)
            .eq("owner", me)
            .select("id, updated_at")
            .maybeSingle();
          if (!data) return fail("NOT_FOUND", "Deck not found.", 404);
          return ok(data);
        }
        const { count } = await db
          .from("atlas_deck_decks")
          .select("id", { count: "exact", head: true })
          .eq("owner", me);
        if ((count ?? 0) >= 20)
          return fail("TOO_MANY", "At most 20 decks.", 409);
        const { data } = await db
          .from("atlas_deck_decks")
          .insert(row)
          .select("id, updated_at")
          .single();
        return ok(data);
      }
      case "deleteDeck":
        await db
          .from("atlas_deck_decks")
          .delete()
          .eq("id", body.id)
          .eq("owner", me);
        return ok({ ok: true });
      case "read":
        if (body.column.type === "outbox")
          return fail("INVALID", "Use outbox.", 400);
        return ok(await readColumn(db, body.column, body.cursor));
      case "thread":
        return ok(await readThread(db, body.account, body.uri));
      case "profile":
        return ok(await readProfile(db, body.account, body.actor));
      case "resolve":
        return ok(await resolveSource(db, body.account, body.link));
      case "typeahead":
        return ok({ actors: await typeahead(db, body.account, body.q) });
      case "card":
        return ok(await linkCard(body.url));
      case "act": {
        if (await writesPaused()) return paused();
        return ok(
          await act(db, body.account, {
            action: body.kind,
            uri: body.uri,
            cid: body.cid,
            did: body.did,
            record: body.record,
            reason: body.reason,
            details: body.details,
          }),
        );
      }
      case "upload": {
        const bytes = Buffer.from(body.data, "base64");
        if (!bytes.length || bytes.length > MAX_IMAGE_BYTES)
          return fail("IMAGE_TOO_BIG", "Images must be at most 1 MB.", 400);
        const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
        const png = bytes.subarray(0, 4).toString("hex") === "89504e47";
        if (
          (body.mime === "image/jpeg" && !jpeg) ||
          (body.mime === "image/png" && !png)
        )
          return fail("BAD_IMAGE", "Not a JPEG or PNG image.", 400);
        const path = `tmp/${randomUUID()}.${jpeg ? "jpg" : "png"}`;
        const { error } = await db.storage
          .from(MEDIA_BUCKET)
          .upload(path, bytes, { contentType: body.mime, upsert: false });
        if (error)
          return fail("UPLOAD_FAILED", "Could not keep the image.", 500);
        return ok({
          path,
          mime: body.mime,
          width: body.width,
          height: body.height,
        });
      }
      case "send": {
        if (await writesPaused()) return paused();
        if (!(await accountExists(body.account)))
          return fail("NOT_FOUND", "Account not found.", 404);
        const problem = postable(body);
        if (problem)
          return fail(problem.toUpperCase(), "The text cannot be posted.", 400);
        const { data: row } = await db
          .from("atlas_deck_posts")
          .insert({ ...rowFields(body), status: "draft", created_by: me })
          .select(
            "id, account_id, text, langs, images, reply, quote, link_card",
          )
          .single();
        if (!row) return fail("FAILED", "Could not save the post.", 500);
        const c = await claimPost(db, row.id, ["draft"]);
        if (c !== "claimed") {
          await db.from("atlas_deck_posts").delete().eq("id", row.id);
          return c === "gap"
            ? gap(body.account)
            : fail("FAILED", "Could not send.", 409);
        }
        const r = await finishSend(db, row as PostRow);
        return r.ok
          ? ok({ id: row.id, url: r.url })
          : fail(
              "SEND_FAILED",
              "Bluesky did not accept the post. It is in the Outbox.",
              502,
              {
                id: row.id,
                reason: r.error,
              },
            );
      }
      case "saveDraft":
      case "schedule": {
        if (!(await accountExists(body.account)))
          return fail("NOT_FOUND", "Account not found.", 404);
        let schedule = {};
        if (body.action === "schedule") {
          const at = Date.parse(body.scheduledAt);
          if (!validZone(body.timeZone))
            return fail("BAD_ZONE", "Unknown time zone.", 400);
          if (at < Date.now() + 60_000 || at > Date.now() + 366 * 86_400_000)
            return fail(
              "BAD_TIME",
              "Choose a time from a minute to a year from now.",
              400,
            );
          const problem = postable(body);
          if (problem)
            return fail(
              problem.toUpperCase(),
              "The text cannot be posted.",
              400,
            );
          schedule = {
            status: "scheduled",
            scheduled_at: new Date(at).toISOString(),
            time_zone: body.timeZone,
            error: null,
          };
        } else
          schedule = { status: "draft", scheduled_at: null, time_zone: null };
        const fields = { ...rowFields(body), ...schedule };
        if (body.id) {
          const before = await editable(body.id, [
            "draft",
            "scheduled",
            "needs_attention",
          ]);
          if (!before)
            return fail(
              "NOT_EDITABLE",
              "That post is being sent or already went out.",
              409,
            );
          // Only a post that is not being sent may change: the update checks its state again.
          const { data } = await db
            .from("atlas_deck_posts")
            .update(fields)
            .eq("id", body.id)
            .in("status", ["draft", "scheduled", "needs_attention"])
            .select(POST_COLUMNS)
            .maybeSingle();
          if (!data)
            return fail(
              "NOT_EDITABLE",
              "That post is being sent or already went out.",
              409,
            );
          const kept = new Set(imagePaths(body.images));
          await removeMedia(
            db,
            imagePaths(before.images).filter((p) => !kept.has(p)),
          );
          return ok({ post: data });
        }
        const { data } = await db
          .from("atlas_deck_posts")
          .insert({ ...fields, created_by: me })
          .select(POST_COLUMNS)
          .single();
        return ok({ post: data });
      }
      case "sendNow":
      case "resend": {
        if (await writesPaused()) return paused();
        const from =
          body.action === "resend"
            ? ["needs_attention"]
            : ["draft", "scheduled"];
        const row = await editable(body.id, from);
        if (!row)
          return fail("NOT_EDITABLE", "That post cannot be sent now.", 409);
        const problem = postable(row);
        if (problem)
          return fail(problem.toUpperCase(), "The text cannot be posted.", 400);
        const c = await claimPost(db, row.id, from);
        if (c === "gap") return gap(row.account_id);
        if (c !== "claimed")
          return fail("NOT_EDITABLE", "That post cannot be sent now.", 409);
        const r = await finishSend(db, row as PostRow);
        return r.ok
          ? ok({ id: row.id, url: r.url })
          : fail(
              "SEND_FAILED",
              "Bluesky did not accept the post. It is in the Outbox.",
              502,
              {
                id: row.id,
                reason: r.error,
              },
            );
      }
      case "unschedule": {
        const { data } = await db
          .from("atlas_deck_posts")
          .update({
            status: "draft",
            scheduled_at: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", body.id)
          .in("status", ["scheduled", "needs_attention"])
          .select("id")
          .maybeSingle();
        if (!data)
          return fail(
            "NOT_EDITABLE",
            "That post is being sent or already went out.",
            409,
          );
        return ok({ ok: true });
      }
      case "remove": {
        const { data } = await db
          .from("atlas_deck_posts")
          .delete()
          .eq("id", body.id)
          .in("status", ["draft", "needs_attention", "published", "cancelled"])
          .select("images")
          .maybeSingle();
        if (!data)
          return fail(
            "NOT_EDITABLE",
            "Move a scheduled post to drafts before removing it.",
            409,
          );
        await removeMedia(db, imagePaths(data.images));
        return ok({ ok: true });
      }
      case "outbox": {
        let q = db
          .from("atlas_deck_posts")
          .select(POST_COLUMNS)
          .neq("status", "cancelled")
          .order("updated_at", { ascending: false })
          .limit(100);
        if (body.account) q = q.eq("account_id", body.account);
        const { data } = await q;
        const posts = data ?? [];
        const paths = [...new Set(posts.flatMap((p) => imagePaths(p.images)))];
        const urls: Record<string, string> = {};
        if (paths.length) {
          const { data: signed } = await db.storage
            .from(MEDIA_BUCKET)
            .createSignedUrls(paths, 600);
          for (const s of signed ?? [])
            if (s.path && s.signedUrl) urls[s.path] = s.signedUrl;
        }
        return ok({ posts, imageUrls: urls });
      }
      case "settings": {
        const patch: { writes_paused?: boolean; dispatch_paused?: boolean } =
          {};
        if (body.writesPaused !== undefined)
          patch.writes_paused = body.writesPaused;
        if (body.dispatchPaused !== undefined)
          patch.dispatch_paused = body.dispatchPaused;
        await db
          .from("atlas_deck_settings")
          .update({
            ...patch,
            updated_at: new Date().toISOString(),
            updated_by: me,
          })
          .eq("id", 1);
        return ok({ ok: true });
      }
    }
  } catch (e) {
    if (e instanceof BlueskyError) return bluesky(e);
    console.error(
      "bluedeck",
      body.action,
      e instanceof Error ? e.name : "error",
    );
    return fail("FAILED", "Something went wrong.", 500);
  }
}
