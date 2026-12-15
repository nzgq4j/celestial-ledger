import { z } from "zod";
import {
  isSameOrigin,
  PRIVATE_RESPONSE_HEADERS,
  readLimitedJson,
} from "@/lib/api-security";

// Sign-in problems reported by the app, written to the server log so they can
// be read without a device attached. No account, email, token or birth data:
// only the error code, Google's error type and a scrubbed message.
export const runtime = "nodejs";

const nativeVersion = z
  .string()
  .max(20)
  .regex(/^[0-9A-Za-z.() -]*$/)
  .optional();

// What the app's web view offers for sharing a badge card (no content, no account).
const shareSchema = z
  .object({
    event: z.literal("badge_share"),
    webShare: z.boolean(),
    canShareFiles: z.boolean(),
    plugin: z.boolean(),
    route: z.enum(["web_share", "plugin", "text", "clipboard", "download"]),
    nativeVersion,
  })
  .strict();

const signInSchema = z
  .object({
    event: z.literal("google_sign_in"),
    code: z.enum([
      "CANCELED",
      "NO_ACCOUNT",
      "FAILED",
      "INVALID_CREDENTIAL",
      "INVALID_ARGUMENT",
      "SUPABASE",
      "UNKNOWN",
    ]),
    type: z
      .string()
      .max(160)
      .regex(/^[A-Za-z0-9_.$:-]*$/)
      .optional(),
    detail: z.string().max(400).optional(),
    stage: z.enum(["native", "supabase", "browser"]),
    fallback: z.boolean().optional(),
    nativeVersion: z
      .string()
      .max(20)
      .regex(/^[0-9A-Za-z.() -]*$/)
      .optional(),
  })
  .strict();

/** Remove anything that could identify a person from an error message. */
export function scrubDetail(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
    .replace(/eyJ[A-Za-z0-9_-]{10,}(\.[A-Za-z0-9_-]+){0,2}/g, "[token]")
    .replace(/[\r\n\t]+/g, " ")
    .slice(0, 300);
}

const schema = z.discriminatedUnion("event", [signInSchema, shareSchema]);

const done = (status: number) =>
  new Response(null, { status, headers: PRIVATE_RESPONSE_HEADERS });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return done(403);
  let body: unknown;
  try {
    body = await readLimitedJson(request, 2_048);
  } catch {
    return done(400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return done(400);
  const d = parsed.data;
  if (d.event === "badge_share") {
    console.warn("[app-diagnostics]", JSON.stringify(d));
    return done(204);
  }
  console.warn(
    "[app-diagnostics]",
    JSON.stringify({
      event: d.event,
      stage: d.stage,
      code: d.code,
      type: d.type ?? null,
      detail: d.detail ? scrubDetail(d.detail) : null,
      fallback: d.fallback ?? false,
      nativeVersion: d.nativeVersion ?? null,
    }),
  );
  return done(204);
}
