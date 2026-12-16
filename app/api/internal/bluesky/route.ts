import { PRIVATE_RESPONSE_HEADERS } from "@/lib/api-security";
import { runDeck, sweepMedia } from "@/lib/bluedeck";
import { runBluesky } from "@/lib/bluesky-plan";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Automatic Bluesky posts (Vercel Cron every 5 minutes, CRON_SECRET bearer): plans the day's
 * posts on the first run of each UTC day and publishes at most one due post (lib/bluesky-plan.ts).
 * Does nothing until an administrator connects the account and switches posting on.
 * Then BlueDeck's scheduled posts that are due (lib/bluedeck.ts runDeck), and images of posts
 * that were never saved are cleared.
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
  const db = createAdminClient();
  let failed = false;
  const run = async <T>(name: string, f: () => Promise<T>) => {
    try {
      return await f();
    } catch (e) {
      failed = true;
      console.error(`${name} run`, e instanceof Error ? e.message : e);
      return { error: "failed" };
    }
  };
  const bluesky = await run("bluesky", () => runBluesky(db));
  const deck = await run("bluedeck", () => runDeck(db));
  const swept = await run("bluedeck media", () => sweepMedia(db));
  return Response.json(
    { ...bluesky, deck, swept },
    { status: failed ? 500 : 200, headers: PRIVATE_RESPONSE_HEADERS },
  );
}
