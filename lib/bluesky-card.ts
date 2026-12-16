import "server-only";
import { GET as horoscopeImage } from "@/app/api/og/horoscope/route";
import { MAX_IMAGE_BYTES, type PostImage } from "@/lib/bluesky";
import { SITE } from "@/lib/share-page";

// The card attached to a Bluesky post: the portrait horoscope card (1000 × 1500), drawn here by
// the same route that serves shared links, so a post shows exactly the reading a shared link does.

export const CARD_W = 1000;
export const CARD_H = 1500;

/** The card as PNG, or null if it could not be drawn or is over Bluesky's image size limit. */
export async function horoscopeCard(
  sign: string,
  period: "daily" | "weekly",
  day: string,
): Promise<PostImage | null> {
  try {
    const q = new URLSearchParams({
      sign,
      period,
      d: day,
      lang: "en",
      format: "portrait",
    });
    const r = await horoscopeImage(
      new Request(`${SITE}/api/og/horoscope?${q.toString()}`),
    );
    if (!r.ok || !r.headers.get("content-type")?.startsWith("image/png"))
      return null;
    const data = new Uint8Array(await r.arrayBuffer());
    if (data.byteLength > MAX_IMAGE_BYTES) return null;
    return { data, mime: "image/png", width: CARD_W, height: CARD_H };
  } catch (e) {
    console.error("bluesky card", e instanceof Error ? e.message : e);
    return null;
  }
}
