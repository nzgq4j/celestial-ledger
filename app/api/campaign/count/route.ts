import { z } from "zod";
import {
  isSameOrigin,
  PRIVATE_RESPONSE_HEADERS,
  readLimitedJson,
  RequestPayloadError,
} from "@/lib/api-security";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CAMPAIGN_EVENTS,
  isCampaignTag,
} from "@/celestial-atlas/src/campaigns/measure";

// Campaign measurement (decision 1A): adds 1 to today's count for an event and campaign tag.
// The body holds those two names only. Nothing about the person is read or stored: the route
// does not log the request, and the database keeps a count per UTC day (migration
// campaign_event_counts). Counting never fails the page: errors answer 204 as well.

export const runtime = "nodejs";

const schema = z
  .object({
    campaign: z.string().refine(isCampaignTag),
    event: z.enum(CAMPAIGN_EVENTS),
  })
  .strict();

const done = () =>
  new Response(null, { status: 204, headers: PRIVATE_RESPONSE_HEADERS });

export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return Response.json(
      { error: "ORIGIN_REJECTED" },
      { status: 403, headers: PRIVATE_RESPONSE_HEADERS },
    );
  let body: unknown;
  try {
    body = await readLimitedJson(request, 256);
  } catch (error) {
    const code =
      error instanceof RequestPayloadError ? error.message : "INVALID_JSON";
    return Response.json(
      { error: code },
      { status: 400, headers: PRIVATE_RESPONSE_HEADERS },
    );
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return Response.json(
      { error: "INVALID_EVENT" },
      { status: 400, headers: PRIVATE_RESPONSE_HEADERS },
    );
  try {
    await createAdminClient().rpc("count_campaign_event", {
      p_campaign: parsed.data.campaign,
      p_event: parsed.data.event,
    });
  } catch {
    // Before the migration is applied, or without server configuration, nothing is counted.
  }
  return done();
}
