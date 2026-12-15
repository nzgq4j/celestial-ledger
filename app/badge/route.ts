import { badgeCardContent, cardImagePath } from "@/lib/badge-card";

// The page a shared badge link opens: /badge?b=<badge>&d=<YYYY-MM-DD>&lang=<language>.
// Its Open Graph and X card image is the badge card rendered on the server
// (/api/og/badge), so the link previews as the card on social sites. The page
// shows the card and a link into the app. It holds nothing personal and is
// kept out of search results.
export const runtime = "nodejs";

const SITE = "https://www.celestialatlas.app";

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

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

  const image = `${SITE}${cardImagePath(q)}`;
  const page = `${SITE}/badge?${new URLSearchParams(
    Object.entries(q).filter((e): e is [string, string] => !!e[1]),
  ).toString()}`;
  const title = escape(content.title);
  const desc = escape(`${content.text} ${content.desc}`);
  const html = `<!doctype html>
<html lang="${content.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Celestial Atlas</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Celestial Atlas">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${escape(page)}">
<meta property="og:image" content="${escape(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${title}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${escape(image)}">
<style>
html,body{margin:0;background:#0a1128;color:#efe6d2;font-family:system-ui,sans-serif}
main{min-height:100vh;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px 16px}
img{width:100%;max-width:720px;height:auto;border-radius:8px;box-shadow:0 12px 40px rgb(0 0 0/.5)}
p{margin:0;max-width:560px;text-align:center;font-size:17px;line-height:1.5;color:#c4c9d8}
a{display:inline-flex;align-items:center;min-height:48px;padding:0 26px;border-radius:24px;background:#c9a35a;color:#0a1128;font-weight:600;font-size:16px;text-decoration:none}
a:focus-visible{outline:2px solid #f3dca6;outline-offset:3px}
</style>
</head>
<body>
<main>
<img src="${escape(cardImagePath(q))}" width="1200" height="630" alt="${title}">
<p>${escape(content.text)}</p>
<a href="/m/today?lang=${content.locale}">${escape(content.openApp)}</a>
</main>
</body>
</html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
