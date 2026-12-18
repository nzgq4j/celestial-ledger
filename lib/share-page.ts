import "server-only";

// The small page a shared link opens (badges, horoscopes). Its Open Graph and X image is
// the card rendered on the server, so the link previews as the card on social sites.
// It shows the card and a link into the app, holds nothing personal and is not indexed.

export const SITE = "https://www.celestialatlas.app";

export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export interface SharePage {
  locale: string;
  /** Path and query of this page, such as "/badge?b=first_light&d=2026-12-15&lang=en". */
  path: string;
  /** Path and query of the 1200 × 630 card image. */
  image: string;
  title: string;
  description: string;
  /** Text under the card. */
  text: string;
  /** The button into the app. */
  action: string;
  actionHref: string;
}

export function sharePageResponse(p: SharePage): Response {
  const e = escapeHtml;
  const image = `${SITE}${p.image}`;
  const html = `<!doctype html>
<html lang="${e(p.locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(p.title)} · Celestial Atlas</title>
<meta name="description" content="${e(p.description)}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Celestial Atlas">
<meta property="og:title" content="${e(p.title)}">
<meta property="og:description" content="${e(p.description)}">
<meta property="og:url" content="${e(SITE + p.path)}">
<meta property="og:image" content="${e(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(p.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(p.title)}">
<meta name="twitter:description" content="${e(p.description)}">
<meta name="twitter:image" content="${e(image)}">
<style>
html,body{margin:0;background:radial-gradient(120% 60% at 50% -10%,rgb(139 108 255/.3),transparent 60%),radial-gradient(120% 50% at 50% 115%,rgb(255 138 43/.14),transparent 60%),#0f0b2a;color:#efe6d2;font-family:system-ui,sans-serif;min-height:100%}
main{min-height:100vh;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px 16px}
img{width:100%;max-width:720px;height:auto;border-radius:24px;box-shadow:0 18px 50px -16px rgb(139 108 255/.7)}
p{margin:0;max-width:560px;text-align:center;font-size:17px;line-height:1.5;color:#c4c9d8}
a{display:inline-flex;align-items:center;min-height:48px;padding:0 26px;border-radius:999px;background:linear-gradient(135deg,#ffd25e,#ff8a2b);color:#1a1030;font-weight:700;box-shadow:0 10px 26px -12px rgb(255 138 43/.9);font-size:16px;text-decoration:none}
a:focus-visible{outline:2px solid #ffe0a3;outline-offset:3px}
</style>
</head>
<body>
<main>
<img src="${e(p.image)}" width="1200" height="630" alt="${e(p.title)}">
<p>${e(p.text)}</p>
<a href="${e(p.actionHref)}">${e(p.action)}</a>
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

/** Path with only the given, non-empty query parameters. */
export function pathWith(
  path: string,
  q: Record<string, string | null | undefined>,
): string {
  const p = new URLSearchParams(
    Object.entries(q).filter((e): e is [string, string] => !!e[1]),
  );
  return `${path}?${p.toString()}`;
}
