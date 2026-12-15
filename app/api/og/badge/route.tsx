import { ImageResponse } from "next/og";
import { badgeCardContent } from "@/lib/badge-card";
import { shieldSvg, tintIcon } from "@/celestial-atlas/src/ui/shareCard";
import { SHIELD_SHADES } from "@/celestial-atlas/src/ui/shieldArt";

// The badge card as a 1200 × 630 PNG for link previews (Open Graph and X cards),
// rendered on the server with next/og (Satori and Resvg). The app draws the same
// card on the device for its Share button; this one shows when a link is shared.
export const runtime = "nodejs";

const W = 1200;
const H = 630;

type Font = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 600;
  style: "normal";
};
let fonts: Promise<Font[]> | null = null;

/** Cormorant Garamond and Work Sans as TrueType from Google Fonts, cached per instance. */
function loadFonts(): Promise<Font[]> {
  const one = async (
    family: string,
    weight: 400 | 600,
    name: string,
  ): Promise<Font> => {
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

/** Satori draws SVG images most reliably from base64 data URLs. */
const base64Svg = (dataUrl: string) =>
  `data:image/svg+xml;base64,${Buffer.from(decodeURIComponent(dataUrl.slice(dataUrl.indexOf(",") + 1))).toString("base64")}`;

/** A fixed scatter of stars, kept clear of the text column. */
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) =>
    (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
  return {
    x: r(1) * W,
    y: r(2) * H,
    size: 2 + r(3) * 3,
    o: 0.25 + r(4) * 0.55,
  };
}).filter((s) => s.x < 470 || s.y < 70 || s.y > 580);

export async function GET(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;
  let content;
  try {
    content = await badgeCardContent({
      b: q.get("b"),
      d: q.get("d"),
      lang: q.get("lang"),
    });
  } catch {
    return new Response("unavailable", { status: 503 });
  }
  if (!content) return new Response("not found", { status: 404 });

  let loaded: Font[] = [];
  try {
    loaded = await loadFonts();
  } catch {
    // Without the fonts the card still renders in the built-in face.
  }
  const serif = loaded.length ? "Cormorant Garamond" : "sans-serif";
  const sans = loaded.length ? "Work Sans" : "sans-serif";
  const glow = SHIELD_SHADES[content.color][0];

  return new ImageResponse(
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        position: "relative",
        background:
          "linear-gradient(180deg, #16234a 0%, #0d1633 55%, #070d22 100%)",
        fontFamily: sans,
      }}
    >
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: s.size,
            background: i % 5 === 0 ? "#e3c27e" : "#efe6d2",
            opacity: s.o,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 28,
          top: 28,
          width: W - 56,
          height: H - 56,
          border: "2px solid rgba(201,163,90,0.55)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 105,
          width: 420,
          height: 420,
          borderRadius: 420,
          background: `radial-gradient(circle, ${glow}55 0%, rgba(0,0,0,0) 70%)`,
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 146,
          width: 300,
          height: 338,
          display: "flex",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={base64Svg(shieldSvg(content.color))}
          width={300}
          height={338}
          alt=""
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={base64Svg(tintIcon(content.icon, "#fffaf0"))}
          width={116}
          height={116}
          alt=""
          style={{ position: "absolute", left: 92, top: 70 }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 500,
          top: 70,
          width: 630,
          height: 490,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: 7,
            color: "#c9a35a",
          }}
        >
          CELESTIAL ATLAS
        </div>
        <div
          style={{
            marginTop: 30,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: 5,
            color: "#e3c27e",
          }}
        >
          {content.eyebrow.toUpperCase()}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 72,
            fontWeight: 600,
            lineHeight: 1.05,
            color: "#efe6d2",
            fontFamily: serif,
          }}
        >
          {content.name}
        </div>
        <div
          style={{
            marginTop: 16,
            fontSize: 27,
            lineHeight: 1.4,
            color: "#c4c9d8",
            maxHeight: 114,
            overflow: "hidden",
          }}
        >
          {content.desc}
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: 25,
            fontWeight: 600,
            color: "#c9a35a",
          }}
        >
          {content.date}
        </div>
        <div style={{ marginTop: 10, fontSize: 22, color: "#8d96b3" }}>
          celestialatlas.app
        </div>
      </div>
    </div>,
    {
      width: W,
      height: H,
      ...(loaded.length ? { fonts: loaded } : {}),
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
