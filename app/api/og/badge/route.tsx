import { ImageResponse } from "next/og";
import {
  CARD_BACKGROUND,
  CARD_CACHE,
  base64Svg,
  cardFonts,
  starField,
} from "@/lib/og-card";
import { badgeCardContent } from "@/lib/badge-card";
import { shieldSvg, tintIcon } from "@/celestial-atlas/src/ui/shareCard";
import { SHIELD_SHADES } from "@/celestial-atlas/src/ui/shieldArt";

// The badge card as a 1200 × 630 PNG for link previews (Open Graph and X cards),
// rendered on the server with next/og (Satori and Resvg). The app draws the same
// card on the device for its Share button; this one shows when a link is shared.
export const runtime = "nodejs";

const W = 1200;
const H = 630;

/** Stars, kept clear of the text column. */
const STARS = starField(W, H, 70, (x, y) => x < 470 || y < 70 || y > 580);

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

  const { options, serif, sans } = await cardFonts();
  const glow = SHIELD_SHADES[content.color][0];

  return new ImageResponse(
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        position: "relative",
        background: CARD_BACKGROUND,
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
            background: s.gold ? "#e3c27e" : "#efe6d2",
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
      ...options,
      headers: {
        "Cache-Control": CARD_CACHE,
      },
    },
  );
}
