import { PRIVATE_RESPONSE_HEADERS } from "@/lib/api-security";
import { runBluesky } from "@/lib/bluesky-plan";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Automatic Bluesky posts (Vercel Cron every 10 minutes, CRON_SECRET bearer): plans the day's
 * posts on the first run of each UTC day and publishes at most one due post (lib/bluesky-plan.ts).
 * Does nothing until an administrator connects the account and switches posting on.
 */
export async function GET(request: Request) {
  const expected = process.env.CRON_SECRET;
  if (
    !expected ||
    request.headers.get("authorization") !== `Bearer ${expected}`
  )
    return Response.json(
      { error: "Unauthorized." },
      { status: 401, headers: PRIVATE_RESPONSE_HEADERS },
    );
  try {
    const result = await runBluesky(createAdminClient());
    return Response.json(result, { headers: PRIVATE_RESPONSE_HEADERS });
  } catch (e) {
    console.error("bluesky run", e instanceof Error ? e.message : e);
    return Response.json(
      { error: "failed" },
      { status: 500, headers: PRIVATE_RESPONSE_HEADERS },
    );
  }
}
