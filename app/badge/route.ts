import { badgeCardContent, cardImagePath } from "@/lib/badge-card";
import { SITE, pathWith, sharePageResponse } from "@/lib/share-page";

// The page a shared badge link opens: /badge?b=<badge>&d=<YYYY-MM-DD>&lang=<language>.
// Its preview image is the badge card rendered on the server (/api/og/badge).
export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = {
    b: url.searchParams.get("b"),
    d: url.searchParams.get("d"),
    lang: url.searchParams.get("lang"),
  };
  let content;
  try {
    content = await badgeCardContent(q);
  } catch {
    content = null;
  }
  if (!content) return Response.redirect(`${SITE}/`, 302);
  return sharePageResponse({
    locale: content.locale,
    path: pathWith("/badge", q),
    image: cardImagePath(q),
    title: content.title,
    description: `${content.text} ${content.desc}`,
    text: content.text,
    action: content.openApp,
    actionHref: `/m/today?lang=${content.locale}`,
  });
}
