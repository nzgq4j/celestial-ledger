import "server-only";

// Shared pieces of the cards rendered on the server with next/og (Satori and Resvg).

export type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 600;
  style: "normal";
};
let fonts: Promise<OgFont[]> | null = null;

/** Cormorant Garamond and Work Sans as TrueType from Google Fonts, cached per instance. */
function loadFonts(): Promise<OgFont[]> {
  const one = async (
    family: string,
    weight: 400 | 600,
    name: string,
  ): Promise<OgFont> => {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`,
      )
    ).text();
    const url = /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/.exec(
      css,
    )?.[1];
    if (!url) throw new Error("font not found");
    return {
      name,
      data: await (await fetch(url)).arrayBuffer(),
      weight,
      style: "normal",
    };
  };
  fonts ??= Promise.all([
    one("Cormorant+Garamond", 600, "Cormorant Garamond"),
    one("Work+Sans", 400, "Work Sans"),
    one("Work+Sans", 600, "Work Sans"),
  ]).catch((e) => {
    fonts = null; // try again on the next request
    throw e;
  });
  return fonts;
}

/**
 * The card fonts, or none (the card then renders in next/og's built-in face).
 * `options` goes to ImageResponse; `serif` and `sans` are the font-family names to use.
 */
export async function cardFonts(): Promise<{
  options: { fonts?: OgFont[] };
  serif: string;
  sans: string;
}> {
  try {
    const loaded = await loadFonts();
    return {
      options: { fonts: loaded },
      serif: "Cormorant Garamond",
      sans: "Work Sans",
    };
  } catch {
    return { options: {}, serif: "sans-serif", sans: "sans-serif" };
  }
}

/** Satori draws SVG images most reliably from base64 data URLs. */
export const base64Svg = (svgOrDataUrl: string) => {
  const svg = svgOrDataUrl.startsWith("data:")
    ? decodeURIComponent(svgOrDataUrl.slice(svgOrDataUrl.indexOf(",") + 1))
    : svgOrDataUrl;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

/** A fixed scatter of stars over a w × h card, minus those `keep` rejects. */
export function starField(
  w: number,
  h: number,
  count: number,
  keep: (x: number, y: number) => boolean,
) {
  return Array.from({ length: count }, (_, i) => {
    const r = (n: number) =>
      (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
    return {
      x: r(1) * w,
      y: r(2) * h,
      size: 2 + r(3) * 3,
      o: 0.25 + r(4) * 0.55,
      gold: i % 5 === 0,
    };
  }).filter((s) => keep(s.x, s.y));
}

export const CARD_BACKGROUND =
  "linear-gradient(180deg, #16234a 0%, #0d1633 55%, #070d22 100%)";
export const CARD_CACHE = "public, max-age=3600, s-maxage=86400";
