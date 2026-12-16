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
  SIGNS,
  claim,
  clearPlanned,
  draftHoroscope,
  planAhead,
  publishRow,
  utcDay,
} from "@/lib/bluesky-plan";
import { appJson, appPreflight, authenticateRequest } from "@/lib/request-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const OPTIONS = appPreflight;

// Bluesky posting for administrators (public.admin_roles, role site_admin), used by the app's
// Bluesky screen. Every request checks the role on the server. One POST with an action:
//   status      connection, switch, posts a day and the latest posts
//   connect     { identifier, password, service? }: signs in; the password is used once, never stored
//   disconnect  signs out and switches automatic posting off
//   check       asks Bluesky whose the stored session is
//   settings    { enabled?, perDay? }: switching on plans the week ahead at once; switching off
//               removes posts still planned; a new posts a day re-plans the days after today
//   calendar    { from, to }: every post on those UTC days (at most 45 days), for the calendar
//   preview     { sign, period, day? }: the post exactly as it would be published
//   post        { sign, period, day? }: publishes it now
//   retry       { id }: publishes a failed or missed post
//   skip        { id }: a planned post will not go out

const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional();
const horoscope = {
  sign: z.enum(SIGNS),
  period: z.enum(["daily", "weekly"]),
  day,
};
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
    })
    .strict(),
  z
    .object({
      action: z.literal("calendar"),
      from: z.iso.date(),
      to: z.iso.date(),
    })
    .strict(),
  z.object({ action: z.literal("preview"), ...horoscope }).strict(),
  z.object({ action: z.literal("post"), ...horoscope }).strict(),
  z.object({ action: z.literal("retry"), id: z.uuid() }).strict(),
  z.object({ action: z.literal("skip"), id: z.uuid() }).strict(),
]);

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

  switch (body.action) {
    case "status": {
      const [{ data: s }, { data: posts }, { data: session }] =
        await Promise.all([
          db
            .from("atlas_bluesky_settings")
            .select(
              "enabled, per_day, account_handle, connected_at, last_error",
            )
            .eq("id", 1)
            .maybeSingle(),
          db
            .from("atlas_bluesky_posts")
            .select(
              "id, sign, period, day, slot_at, manual, status, error, post_url, posted_at",
            )
            .order("slot_at", { ascending: false })
            .limit(40),
          db.rpc("atlas_bluesky_session_get"),
        ]);
      return ok({
        connected: !!session,
        handle: s?.account_handle ?? null,
        connectedAt: s?.connected_at ?? null,
        enabled: s?.enabled ?? false,
        perDay: s?.per_day ?? 3,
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
      const { data: before } = await db
        .from("atlas_bluesky_settings")
        .select("enabled, per_day")
        .eq("id", 1)
        .maybeSingle();
      const patch: { enabled?: boolean; per_day?: number } = {};
      if (body.enabled !== undefined) patch.enabled = body.enabled;
      if (body.perDay !== undefined) patch.per_day = body.perDay;
      const { error } = await db
        .from("atlas_bluesky_settings")
        .update({
          ...patch,
          updated_at: new Date().toISOString(),
          updated_by: by,
        })
        .eq("id", 1);
      if (error) return fail("FAILED", "Could not save.", 500);
      const now = Date.now();
      const enabled = patch.enabled ?? before?.enabled ?? false;
      const perDay = patch.per_day ?? before?.per_day ?? 3;
      if (!enabled) await clearPlanned(db, now, "all");
      else if (patch.per_day !== undefined && patch.per_day !== before?.per_day)
        await clearPlanned(db, now, "later_days");
      if (enabled && (await connected(db))) await planAhead(db, now, perDay);
      return ok({ ok: true });
    }
    case "calendar": {
      const span = (Date.parse(body.to) - Date.parse(body.from)) / 86_400_000;
      if (!(span >= 0 && span <= 45))
        return fail("INVALID", "Choose up to 45 days.", 400);
      const { data, error } = await db
        .from("atlas_bluesky_posts")
        .select(
          "id, sign, period, day, slot_at, manual, status, error, post_url, posted_at",
        )
        .gte("day", body.from)
        .lte("day", body.to)
        .order("slot_at", { ascending: true })
        .limit(500);
      if (error) return fail("FAILED", "Could not load the calendar.", 500);
      return ok({ posts: data ?? [] });
    }
    case "preview": {
      const d = draftHoroscope(
        body.sign,
        body.period,
        body.day ?? utcDay(Date.now()),
      );
      if (!d) return fail("NOT_FOUND", "No reading for that day.", 404);
      return ok({ text: d.text, alt: d.alt, link: d.link, image: d.image });
    }
    case "post": {
      const d = body.day ?? utcDay(Date.now());
      if (!draftHoroscope(body.sign, body.period, d))
        return fail("NOT_FOUND", "No reading for that day.", 404);
      const { data: row, error } = await db
        .from("atlas_bluesky_posts")
        .insert({
          sign: body.sign,
          period: body.period,
          day: d,
          slot_at: new Date().toISOString(),
          manual: true,
          status: "posting",
          posted_by: by,
        })
        .select("id, sign, period, day")
        .single();
      if (error || !row)
        return fail("FAILED", "Could not record the post.", 500);
      const r = await publishRow(db, row);
      return r.ok ? ok({ url: r.url }) : fail("FAILED", r.error, 502);
    }
    case "retry": {
      const { data: row } = await db
        .from("atlas_bluesky_posts")
        .select("id, sign, period, day")
        .eq("id", body.id)
        .maybeSingle();
      if (!row || !(await claim(db, row.id, ["failed", "missed"])))
        return fail("NOT_RETRYABLE", "That post cannot be retried.", 409);
      await db
        .from("atlas_bluesky_posts")
        .update({ posted_by: by })
        .eq("id", row.id);
      const r = await publishRow(db, row);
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
