import "server-only";
import { GET as horoscopeImage } from "@/app/api/og/horoscope/route";
import { GET as numbersImage } from "@/app/api/og/numbers/route";
import { GET as tarotImage } from "@/app/api/og/tarot/route";
import { MAX_IMAGE_BYTES, type PostImage } from "@/lib/bluesky";
import { SITE } from "@/lib/share-page";

// The card attached to a Bluesky post: the portrait card (1000 × 1500) of a horoscope, tarot
// reading or number, drawn here by the same route that serves shared links, so a post shows
// exactly what a shared link does.

export const CARD_W = 1000;
export const CARD_H = 1500;

const ROUTES: Record<string, (r: Request) => Promise<Response> | Response> = {
  "/api/og/horoscope": horoscopeImage,
  "/api/og/tarot": tarotImage,
  "/api/og/numbers": numbersImage,
};

/**
 * The card at `path` (one of the card routes above, with its query) as PNG, or null if it could
 * not be drawn or is over Bluesky's image size limit.
 */
export async function cardImage(path: string): Promise<PostImage | null> {
  try {
    const url = new URL(path, SITE);
    const route = ROUTES[url.pathname];
    if (!route || url.origin !== new URL(SITE).origin) return null;
    const r = await route(new Request(url.toString()));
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
