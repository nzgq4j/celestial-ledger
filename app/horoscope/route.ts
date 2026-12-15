import { horoscopeCardContent, horoscopeImagePath } from "@/lib/horoscope-card";
import { SITE, pathWith, sharePageResponse } from "@/lib/share-page";

// The page a shared horoscope link opens:
// /horoscope?sign=<sign>&period=daily|weekly&d=<YYYY-MM-DD>&m=<Moon sign>&lang=<language>.
// Its preview image is the whole reading, rendered on the server (/api/og/horoscope).
export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = {
    sign: url.searchParams.get("sign"),
    period: url.searchParams.get("period"),
    d: url.searchParams.get("d"),
    m: url.searchParams.get("m"),
    lang: url.searchParams.get("lang"),
  };
  const content = horoscopeCardContent(q);
  if (!content) return Response.redirect(`${SITE}/`, 302);
  return sharePageResponse({
    locale: content.locale,
    path: pathWith("/horoscope", q),
    image: horoscopeImagePath(q),
    title: content.title,
    description: `${content.date}. ${content.description}`.slice(0, 300),
    text: content.read,
    action: content.openApp,
    actionHref: `/m/stars/horoscope?lang=${content.locale}`,
  });
}
