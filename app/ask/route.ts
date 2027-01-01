import { askCardContent, askImagePath } from "@/lib/ask-card";
import { SITE, pathWith, sharePageResponse } from "@/lib/share-page";

// The page a shared answer from Ask the Atlas opens: /ask?a=<1 to 20>&lang=<language>.
// Its preview image is the globe with the answer, rendered on the server (/api/og/ask).
export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = {
    a: url.searchParams.get("a"),
    lang: url.searchParams.get("lang"),
  };
  const content = askCardContent(q);
  // Without an answer, the address opens the globe itself.
  if (!content) return Response.redirect(`${SITE}/m/ask${url.search}`, 307);
  return sharePageResponse({
    locale: content.locale,
    path: pathWith("/ask", q),
    image: askImagePath(q),
    title: content.title,
    description: content.read,
    text: content.read,
    action: content.openApp,
    actionHref: `/m/ask?lang=${content.locale}`,
  });
}
