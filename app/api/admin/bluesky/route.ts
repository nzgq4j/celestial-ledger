import { z } from "zod";
import {
  checkConnection,
  connected,
  connectAccount,
  disconnectAccount,
  errorCode,
  serviceUrl,
} from "@/lib/bluesky";
import {
  GAP_MS,
  KINDS,
  NUMBER_SUBJECTS,
  SETTINGS_COLUMNS,
  SIGNS,
  TAROT_CARDS,
  TAROT_DECKS,
  claim,
  clearPlanned,
  draftFor,
  lastPosted,
  planAhead,
  publishRow,
  settingsOf,
  utcDay,
  type Kind,
  type PostSubject,
} from "@/lib/bluesky-plan";
import { appJson, appPreflight, authenticateRequest } from "@/lib/request-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const OPTIONS = appPreflight;

// Bluesky posting for administrators (public.admin_roles, role site_admin), used by the app's
// Bluesky screen. Every request checks the role on the server. One POST with an action:
//   status      connection, switches, posts a day per kind and the latest posts
//   connect     { identifier, password, service? }: signs in; the password is used once, never stored
//   disconnect  signs out and switches automatic posting off
//   check       asks Bluesky whose the stored session is
//   settings    { enabled?, perDay?, kinds?: { horoscope|tarot|numerology: { on?, perDay? } } }:
//               switching on plans the week ahead at once; switching posting or a kind off removes
//               its posts still planned; a new posts a day re-plans that kind from tomorrow.
//               perDay alone is the horoscope posts a day.
//   calendar    { from, to }: every post on those UTC days (at most 45 days), for the calendar
//   preview     { kind?, sign?, period?, subject?, day? }: the post exactly as it would be
//               published; a tarot or numerology preview without a subject picks one at random
//   post        the same: publishes it now, unless a post went out in the last 15 minutes
//   retry       { id }: publishes a failed or missed post (the same 15-minute rule)
//   publish     { id }: publishes a planned post now instead of at its time (the same rule); a
//               post planned for a later day moves to today, so its reading is today's
//   skip        { id }: a planned post will not go out

const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional();
const subjectFields = {
  kind: z.enum(KINDS).default("horoscope"),
  sign: z.enum(SIGNS).optional(),
  period: z.enum(["daily", "weekly"]).default("daily"),
  subject: z
    .string()
    .regex(/^[a-zA-Z]+:[a-z0-9-]{1,20}$/)
    .optional(),
  day,
};
const kindSettings = z
  .object({
    on: z.boolean().optional(),
    perDay: z.number().int().min(1).max(6).optional(),
  })
  .strict();
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status") }).strict(),
  z
    .object({
      action: z.literal("connect"),
      identifier: z.string().trim().min(1).max(254),
      password: z.string().min(1).max(256),
      service: z.string().max(200).optional(),
    })
    .strict(),
  z.object({ action: z.literal("disconnect") }).strict(),
  z.object({ action: z.literal("check") }).strict(),
  z
    .object({
      action: z.literal("settings"),
      enabled: z.boolean().optional(),
      perDay: z.number().int().min(1).max(6).optional(),
      kinds: z
        .object({
          horoscope: kindSettings.optional(),
          tarot: kindSettings.optional(),
          numerology: kindSettings.optional(),
        })
        .strict()
        .optional(),
    })
    .strict(),
  z
    .object({
      action: z.literal("calendar"),
      from: z.iso.date(),
      to: z.iso.date(),
    })
    .strict(),
  z.object({ action: z.literal("preview"), ...subjectFields }).strict(),
  z.object({ action: z.literal("post"), ...subjectFields }).strict(),
  z.object({ action: z.literal("retry"), id: z.uuid() }).strict(),
  z.object({ action: z.literal("publish"), id: z.uuid() }).strict(),
  z.object({ action: z.literal("skip"), id: z.uuid() }).strict(),
]);

const pick = <T>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];

/** The post asked for, with a random tarot card or number when none is given; null if unknown. */
function subjectOf(b: {
  kind: Kind;
  sign?: string;
  period: "daily" | "weekly";
  subject?: string;
  day?: string;
}): PostSubject | null {
  const day = b.day ?? utcDay(Date.now());
  if (b.kind === "horoscope")
    return b.sign
      ? {
          kind: "horoscope",
          sign: b.sign,
          period: b.period,
          subject: null,
          day,
        }
      : null;
  const subject =
    b.subject ??
    (b.kind === "tarot"
      ? `${pick(TAROT_DECKS)}:${pick(TAROT_CARDS)}`
      : pick(NUMBER_SUBJECTS));
  return { kind: b.kind, sign: null, period: "daily", subject, day };
}

const POST_COLUMNS =
  "id, kind, sign, subject, period, day, slot_at, manual, status, error, post_url, posted_at";

export async function POST(request: Request) {
  const fail = (code: string, error: string, status: number) =>
    appJson(request, { code, error }, status);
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
  const by = auth.user.userId;
  const ok = (data: unknown) => appJson(request, data);
  /** 409 when a post went out in the last 15 minutes, with when the next may go. */
  const gap = async () => {
    const last = await lastPosted(db);
    const next = new Date(Math.max(last + GAP_MS, Date.now())).toISOString();
    return appJson(
      request,
      {
        code: "GAP",
        error: `A post went out less than 15 minutes ago. The next can go at ${next.slice(11, 16)} UTC.`,
        nextAt: next,
      },
      409,
    );
  };

  switch (body.action) {
    case "status": {
      const [{ data: s }, { data: posts }, { data: session }] =
        await Promise.all([
          db
            .from("atlas_bluesky_settings")
            .select(
              `${SETTINGS_COLUMNS}, account_handle, connected_at, last_error`,
            )
            .eq("id", 1)
            .maybeSingle(),
          db
            .from("atlas_bluesky_posts")
            .select(POST_COLUMNS)
            .order("slot_at", { ascending: false })
            .limit(40),
          db.rpc("atlas_bluesky_session_get"),
        ]);
      const settings = settingsOf(s);
      return ok({
        connected: !!session,
        handle: s?.account_handle ?? null,
        connectedAt: s?.connected_at ?? null,
        enabled: settings.enabled,
        perDay: settings.horoscope.perDay,
        kinds: {
          horoscope: settings.horoscope,
          tarot: settings.tarot,
          numerology: settings.numerology,
        },
        lastError: s?.last_error ?? null,
        today: utcDay(Date.now()),
        posts: posts ?? [],
      });
    }
    case "connect": {
      const service = serviceUrl(body.service);
      if (!service) return fail("BAD_SERVICE", "Invalid server address.", 400);
      try {
        const r = await connectAccount(
          db,
          body.identifier.replace(/^@/, ""),
          body.password,
          service,
          by,
        );
        return ok(r);
      } catch (e) {
        return fail(errorCode(e).toUpperCase(), "Could not sign in.", 400);
      }
    }
    case "disconnect":
      await disconnectAccount(db, by);
      return ok({ ok: true });
    case "check":
      try {
        return ok(await checkConnection(db));
      } catch (e) {
        return fail(errorCode(e).toUpperCase(), "Bluesky did not answer.", 502);
      }
    case "settings": {
      const { data: beforeRow } = await db
        .from("atlas_bluesky_settings")
        .select(SETTINGS_COLUMNS)
        .eq("id", 1)
        .maybeSingle();
      const before = settingsOf(beforeRow);
      const kinds = {
        ...body.kinds,
        horoscope: {
          ...body.kinds?.horoscope,
          ...(body.perDay !== undefined &&
          body.kinds?.horoscope?.perDay === undefined
            ? { perDay: body.perDay }
            : {}),
        },
      };
      const after = settingsOf(beforeRow);
      if (body.enabled !== undefined) after.enabled = body.enabled;
      for (const k of KINDS) after[k] = { ...after[k], ...kinds[k] };
      const { error } = await db
        .from("atlas_bluesky_settings")
        .update({
          enabled: after.enabled,
          horoscope_enabled: after.horoscope.on,
          per_day: after.horoscope.perDay,
          tarot_enabled: after.tarot.on,
          tarot_per_day: after.tarot.perDay,
          numerology_enabled: after.numerology.on,
          numerology_per_day: after.numerology.perDay,
          updated_at: new Date().toISOString(),
          updated_by: by,
        })
        .eq("id", 1);
      if (error) return fail("FAILED", "Could not save.", 500);
      const now = Date.now();
      if (!after.enabled) await clearPlanned(db, now, "all");
      else
        for (const k of KINDS) {
          if (!after[k].on) await clearPlanned(db, now, "all", k);
          else if (after[k].perDay !== before[k].perDay)
            await clearPlanned(db, now, "later_days", k);
        }
      if (after.enabled && (await connected(db)))
        await planAhead(db, now, after);
      return ok({ ok: true });
    }
    case "calendar": {
      const span = (Date.parse(body.to) - Date.parse(body.from)) / 86_400_000;
      if (!(span >= 0 && span <= 45))
        return fail("INVALID", "Choose up to 45 days.", 400);
      const { data, error } = await db
        .from("atlas_bluesky_posts")
        .select(POST_COLUMNS)
        .gte("day", body.from)
        .lte("day", body.to)
        .order("slot_at", { ascending: true })
        .limit(500);
      if (error) return fail("FAILED", "Could not load the calendar.", 500);
      return ok({ posts: data ?? [] });
    }
    case "preview": {
      const subject = subjectOf(body);
      const d = subject && draftFor(subject);
      if (!subject || !d)
        return fail("NOT_FOUND", "No reading for that post.", 404);
      return ok({
        kind: subject.kind,
        subject: subject.subject,
        text: d.text,
        alt: d.alt,
        link: d.link,
        image: d.image,
      });
    }
    case "post": {
      const subject = subjectOf(body);
      if (!subject || !draftFor(subject))
        return fail("NOT_FOUND", "No reading for that post.", 404);
      const { data: row, error } = await db
        .from("atlas_bluesky_posts")
        .insert({
          ...subject,
          slot_at: new Date().toISOString(),
          manual: true,
          status: "planned",
          posted_by: by,
        })
        .select("id, kind, sign, subject, period, day")
        .single();
      if (error || !row)
        return fail("FAILED", "Could not record the post.", 500);
      const c = await claim(db, row.id, ["planned"]);
      if (c !== "claimed") {
        await db
          .from("atlas_bluesky_posts")
          .delete()
          .eq("id", row.id)
          .eq("status", "planned");
        return c === "gap"
          ? await gap()
          : fail("TAKEN", "Already posting.", 409);
      }
      const r = await publishRow(db, row);
      return r.ok ? ok({ url: r.url }) : fail("FAILED", r.error, 502);
    }
    case "retry": {
      const { data: row } = await db
        .from("atlas_bluesky_posts")
        .select("id, kind, sign, subject, period, day")
        .eq("id", body.id)
        .maybeSingle();
      const c = row ? await claim(db, row.id, ["failed", "missed"]) : "taken";
      if (c === "gap") return await gap();
      if (!row || c !== "claimed")
        return fail("NOT_RETRYABLE", "That post cannot be retried.", 409);
      await db
        .from("atlas_bluesky_posts")
        .update({ posted_by: by })
        .eq("id", row.id);
      const r = await publishRow(db, row);
      return r.ok ? ok({ url: r.url }) : fail("FAILED", r.error, 502);
    }
    case "publish": {
      const { data: row } = await db
        .from("atlas_bluesky_posts")
        .select("id, kind, sign, subject, period, day")
        .eq("id", body.id)
        .maybeSingle();
      const c = row ? await claim(db, row.id, ["planned"]) : "taken";
      if (c === "gap") return await gap();
      if (!row || c !== "claimed")
        return fail("NOT_PLANNED", "That post is not planned.", 409);
      const now = new Date();
      const today = utcDay(now.getTime());
      const { error: moved } = await db
        .from("atlas_bluesky_posts")
        .update({ day: today, slot_at: now.toISOString(), posted_by: by })
        .eq("id", row.id);
      if (moved) {
        // Today already has this sign, card or number planned or posted.
        await db
          .from("atlas_bluesky_posts")
          .update({ status: "planned", claimed_at: null })
          .eq("id", row.id);
        return fail(
          "DUPLICATE_TODAY",
          "Today already has a post of this sign, card or number.",
          409,
        );
      }
      const r = await publishRow(db, { ...row, day: today });
      return r.ok ? ok({ url: r.url }) : fail("FAILED", r.error, 502);
    }
    case "skip": {
      const { data } = await db
        .from("atlas_bluesky_posts")
        .update({ status: "skipped" })
        .eq("id", body.id)
        .eq("status", "planned")
        .select("id");
      if (!data?.length)
        return fail("NOT_PLANNED", "That post is not planned.", 409);
      return ok({ ok: true });
    }
  }
}
