import {
  numbersCardContent,
  numbersImagePath,
  numbersQuery,
} from "@/lib/numbers-card";
import { SITE, pathWith, sharePageResponse } from "@/lib/share-page";

// The page a shared numbers link opens (a core number, today's cycles, or two Life Paths;
// see lib/numbers-card.ts). Its preview image is the whole reading, rendered on the server
// (/api/og/numbers).
export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = numbersQuery(url);
  const content = numbersCardContent(q);
  // Not a shared reading: an old /numbers bookmark or link, which opens the app's
  // Numbers screen with its query string, as the earlier redirect did.
  if (!content) return Response.redirect(`${SITE}/m/numbers${url.search}`, 308);
  return sharePageResponse({
    locale: content.locale,
    path: pathWith("/numbers", q),
    image: numbersImagePath(q),
    title: content.pageTitle,
    description: content.description.slice(0, 300),
    text: content.read,
    action: content.openApp,
    actionHref: `/m/numbers?lang=${content.locale}`,
  });
}
