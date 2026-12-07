import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { PRIVATE_RESPONSE_HEADERS, readLimitedJson } from "@/lib/api-security";
import {
  PlayListingError,
  publishListing,
  readListing,
} from "@/lib/google-play/listing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export const APPLY_CONFIRMATION = "publish store listing";

const schema = z
  .object({
    mode: z.enum(["read", "apply"]),
    confirm: z.string().max(100).optional(),
  })
  .strict();

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: PRIVATE_RESPONSE_HEADERS });

function authorized(request: Request) {
  const expected = process.env.PLAY_CATALOG_ADMIN_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!expected || expected.length < 32) return false;
  const a = Buffer.from(given),
    b = Buffer.from(`Bearer ${expected}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Temporary owner tool (PLAY_CATALOG_ADMIN_SECRET bearer). "read" shows the
 * current Play listing; "apply" publishes docs/store/google-play (text in
 * four languages; icon, feature graphic and 8 screenshots). Delete after use.
 */
export async function POST(request: Request) {
  if (!authorized(request)) return json({ error: "Unauthorized." }, 401);
  let body: unknown;
  try {
    body = await readLimitedJson(request, 1_024);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: "Invalid request." }, 422);
  const { mode, confirm } = parsed.data;
  if (mode === "apply" && confirm !== APPLY_CONFIRMATION)
    return json({ error: "Confirmation does not match." }, 422);
  try {
    if (mode === "read") return json({ mode, current: await readListing() });
    const result = await publishListing();
    return json({ mode, ...result, after: await readListing() });
  } catch (e) {
    if (e instanceof PlayListingError)
      return json(
        {
          error: e.message,
          step: e.step,
          status: e.httpStatus,
          detail: e.detail,
        },
        502,
      );
    return json(
      {
        error: e instanceof Error ? e.message : "Play listing request failed.",
      },
      502,
    );
  }
}
