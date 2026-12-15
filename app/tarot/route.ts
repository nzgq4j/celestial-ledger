import { tarotCardContent, tarotImagePath } from "@/lib/tarot-card";
import { SITE, pathWith, sharePageResponse } from "@/lib/share-page";

// The page a shared tarot link opens:
// /tarot?spread=<spread>&deck=<deck>&cards=<ids, "r" for reversed>&lang=<language>.
// Its preview image is the reading card rendered on the server (/api/og/tarot).
export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = {
    spread: url.searchParams.get("spread"),
    deck: url.searchParams.get("deck"),
    cards: url.searchParams.get("cards"),
    lang: url.searchParams.get("lang"),
  };
  const content = tarotCardContent(q);
  // Not a shared reading: an old /tarot bookmark or link, which opens the app's
  // Tarot screen with its query string, as the earlier redirect did.
  if (!content) return Response.redirect(`${SITE}/m/tarot${url.search}`, 308);
  const list = content.cards
    .map((c) => `${c.position}: ${c.name} (${c.orientation})`)
    .join(" · ");
  return sharePageResponse({
    locale: content.locale,
    path: pathWith("/tarot", q),
    image: tarotImagePath(q),
    title: content.title,
    description: `${content.deck}. ${list}`.slice(0, 300),
    text: content.read,
    action: content.openApp,
    actionHref: `/m/tarot?lang=${content.locale}`,
  });
}
