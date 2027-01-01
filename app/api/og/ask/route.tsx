import { ImageResponse } from "next/og";
import { FACE, TRACKING } from "@/celestial-atlas/src/ask/lettering";
import { SIZE } from "@/celestial-atlas/src/ask/motion";
import { askCardContent, globeArt, type AskCardContent } from "@/lib/ask-card";
import { Frame, MUTED, caps, drawStars, gradTitle } from "@/lib/og-blocks";
import {
  CARD_BACKGROUND,
  CARD_CACHE,
  cardFonts,
  starField,
} from "@/lib/og-card";

// An answer from Ask the Atlas rendered on the server with next/og: 1200 × 630 for link previews,
// or 1000 × 1500 with ?format=portrait for Pinterest.
export const runtime = "nodejs";

/** Width of the lettering square over the globe's: the window is 69 percent of it, and the die's face is SIZE / √3 from centre to corner. */
const SQUARE = (0.69 * SIZE) / Math.sqrt(3);

/** The globe, `size` pixels wide, with the answer on its die. */
function Globe({
  c,
  art,
  size,
  serif,
}: {
  c: AskCardContent;
  art: string;
  size: number;
  serif: string;
}) {
  const side = size * SQUARE;
  const k = side / FACE;
  const font = c.lettering.size * k;
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: size,
        height: size,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={art} width={size} height={size} />
      {c.lettering.lines.map((l, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (size - side) / 2,
            // The capitals of Cormorant Garamond stand 0.63 of the size above the baseline.
            top: (size - side) / 2 + l.y * k - font * 0.83,
            width: side,
            display: "flex",
            justifyContent: "center",
            fontFamily: serif,
            fontWeight: 600,
            fontSize: font,
            lineHeight: 1,
            letterSpacing: font * TRACKING,
            whiteSpace: "nowrap",
            color: "#fffdf8",
          }}
        >
          {l.text}
        </div>
      ))}
    </div>
  );
}

function card(
  c: AskCardContent,
  art: string,
  tall: boolean,
  serif: string,
  sans: string,
) {
  const W = tall ? 1000 : 1200;
  const H = tall ? 1500 : 630;
  const words = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: tall ? 860 : 480,
      }}
    >
      <div style={caps(tall ? 24 : 18, tall ? 9 : 6)}>CELESTIAL ATLAS</div>
      <div
        style={{
          marginTop: 22,
          fontSize: tall ? 78 : 60,
          lineHeight: 1.08,
          ...gradTitle(sans),
          textAlign: "center",
          justifyContent: "center",
        }}
      >
        {c.name}
      </div>
      {tall ? null : (
        <div style={{ marginTop: 26, fontSize: 20, color: MUTED }}>
          celestialatlas.app
        </div>
      )}
    </div>
  );
  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        flexDirection: tall ? "column" : "row",
        alignItems: "center",
        justifyContent: "center",
        gap: tall ? 60 : 40,
        position: "relative",
        background: CARD_BACKGROUND,
        fontFamily: sans,
      }}
    >
      {drawStars(
        starField(
          W,
          H,
          tall ? 140 : 60,
          (x, y) => x < 50 || x > W - 50 || y < 50 || y > H - 45,
        ),
      )}
      <Frame w={W} h={H} inset={tall ? 34 : 28} />
      {words}
      <Globe c={c} art={art} size={tall ? 860 : 536} serif={serif} />
      {tall ? (
        <div style={{ fontSize: 28, color: MUTED }}>celestialatlas.app</div>
      ) : null}
    </div>
  );
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const content = askCardContent({
    a: url.searchParams.get("a"),
    lang: url.searchParams.get("lang"),
  });
  if (!content) return new Response("not found", { status: 404 });
  const tall = url.searchParams.get("format") === "portrait";
  const [{ options, serif, sans }, art] = await Promise.all([
    cardFonts(),
    globeArt(),
  ]);
  return new ImageResponse(card(content, art, tall, serif, sans), {
    width: tall ? 1000 : 1200,
    height: tall ? 1500 : 630,
    ...options,
    headers: { "Cache-Control": CARD_CACHE },
  });
}
