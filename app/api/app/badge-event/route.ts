import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

// An event badge's name, description, icon and colour, for the badge share page
// (/m/share/badge), which opens in Chrome without the member's session. It
// returns only what the share card shows; codes and who earned what stay private.
export const runtime = "nodejs";

const idSchema = z.string().regex(/^[a-z][a-z0-9_]{1,39}$/);

export async function GET(request: Request): Promise<Response> {
  const id = idSchema.safeParse(new URL(request.url).searchParams.get("id"));
  if (!id.success)
    return Response.json({ error: "invalid id" }, { status: 400 });

  // The generated database types predate the badge tables, so this query is untyped.
  const db = createAdminClient() as unknown as SupabaseClient;
  const { data, error } = await db
    .from("atlas_badge_events")
    .select("id,names,blurbs,icon,color")
    .eq("id", id.data)
    .maybeSingle();
  if (error) return Response.json({ error: "unavailable" }, { status: 503 });
  if (!data) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(data, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
}
