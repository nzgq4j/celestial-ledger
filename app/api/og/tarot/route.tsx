import { ImageResponse } from "next/og";
import {
  cardArtSvg,
  tarotCardContent,
  type TarotCardContent,
} from "@/lib/tarot-card";
import {
  CARD_BACKGROUND,
  CARD_CACHE,
  base64Svg,
  cardFonts,
  starField,
} from "@/lib/og-card";

// A tarot reading card rendered on the server with next/og: 1200 × 630 for link previews, or
// 1000 × 1500 with ?format=portrait for Pinterest. It shows the drawn cards' art from the deck
// (turned over when reversed), the spread and the deck; the portrait card also lists each card
// with its position. The reading itself is on the card the app draws on the device.
export const runtime = "nodejs";

type Art = (string | null)[];

const drawStars = (stars: ReturnType<typeof starField>) =>
  stars.map((s, i) => (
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
  ));

const caps = (size: number, spacing: number, color = "#c9a35a") => ({
  fontSize: size,
  fontWeight: 600,
  letterSpacing: spacing,
  color,
});

/** The drawn cards in rows within a box of the given width. */
function cardRows(c: TarotCardContent, art: Art, width: number, maxW: number) {
  const rows = c.cards.length > 7 ? 2 : 1;
  const perRow = Math.ceil(c.cards.length / rows);
  const gap = 10;
  const w = Math.min(maxW, Math.floor((width - gap * (perRow - 1)) / perRow));
  const h = Math.round(w * 1.6);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} style={{ display: "flex", gap, justifyContent: "center" }}>
          {c.cards.slice(r * perRow, (r + 1) * perRow).map((card, i) => {
            const svg = art[r * perRow + i];
            return svg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={card.id}
                src={base64Svg(svg)}
                width={w}
                height={h}
                alt=""
                style={{
                  borderRadius: 6,
                  ...(card.reversed ? { transform: "rotate(180deg)" } : {}),
                }}
              />
            ) : (
              <div
                key={card.id}
                style={{
                  width: w,
                  height: h,
                  borderRadius: 6,
                  border: "2px solid #c9a35a",
                  background: "#111c3d",
                  display: "flex",
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

function landscape(c: TarotCardContent, art: Art, serif: string, sans: string) {
  const W = 1200;
  const H = 630;
  return (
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
      {drawStars(starField(W, H, 60, (x, y) => y < 60 || y > 575 || x < 60))}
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
          left: 80,
          top: 70,
          width: 420,
          height: 490,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={caps(22, 7)}>CELESTIAL ATLAS</div>
        <div style={{ ...caps(22, 5, "#e3c27e"), marginTop: 30 }}>
          {c.eyebrow.toUpperCase()}
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: c.spread.length > 18 ? 52 : 68,
            fontWeight: 600,
            lineHeight: 1.05,
            color: "#efe6d2",
            fontFamily: serif,
          }}
        >
          {c.spread}
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 26,
            fontWeight: 600,
            color: "#c9a35a",
          }}
        >
          {c.deck}
        </div>
        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: "1px solid rgba(226,191,112,0.5)",
            fontSize: 24,
            lineHeight: 1.4,
            color: "#c4c9d8",
          }}
        >
          {c.read}
        </div>
        <div style={{ marginTop: 12, fontSize: 21, color: "#8d96b3" }}>
          celestialatlas.app
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 530,
          top: 60,
          width: 600,
          height: 510,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {cardRows(c, art, 600, c.cards.length === 1 ? 260 : 180)}
      </div>
    </div>
  );
}

function portrait(c: TarotCardContent, art: Art, serif: string, sans: string) {
  const W = 1000;
  const H = 1500;
  const listSize = c.cards.length > 10 ? 23 : c.cards.length > 5 ? 27 : 32;
  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        background: CARD_BACKGROUND,
        fontFamily: sans,
      }}
    >
      {drawStars(
        starField(W, H, 140, (x, y) => y < 70 || y > 1440 || x < 60 || x > 940),
      )}
      <div
        style={{
          position: "absolute",
          left: 34,
          top: 34,
          width: W - 68,
          height: H - 68,
          border: "2px solid rgba(201,163,90,0.55)",
          display: "flex",
        }}
      />
      <div style={{ ...caps(26, 9) }}>CELESTIAL ATLAS</div>
      <div style={{ ...caps(24, 5, "#e3c27e"), marginTop: 34 }}>
        {c.eyebrow.toUpperCase()}
      </div>
      <div
        style={{
          marginTop: 8,
          fontSize: 76,
          fontWeight: 600,
          color: "#efe6d2",
          fontFamily: serif,
          textAlign: "center",
          lineHeight: 1.05,
          maxWidth: 840,
          justifyContent: "center",
        }}
      >
        {c.spread}
      </div>
      <div
        style={{
          marginTop: 10,
          fontSize: 30,
          fontWeight: 600,
          color: "#c9a35a",
        }}
      >
        {c.deck}
      </div>
      <div style={{ marginTop: 40, display: "flex" }}>
        {cardRows(c, art, 820, c.cards.length === 1 ? 340 : 220)}
      </div>
      <div
        style={{
          marginTop: 36,
          width: 800,
          display: "flex",
          flexDirection: "column",
          gap: Math.round(listSize * 0.45),
        }}
      >
        {c.cards.map((card) => (
          <div
            key={card.id}
            style={{ display: "flex", fontSize: listSize, color: "#d3d7e3" }}
          >
            <span
              style={{ color: "#e3c27e", fontWeight: 600, marginRight: 10 }}
            >
              {card.position}:
            </span>
            <span>
              {card.name} ({card.orientation})
            </span>
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 80,
          fontSize: 26,
          color: "#8d96b3",
        }}
      >
        celestialatlas.app
      </div>
    </div>
  );
}

export async function GET(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const content = tarotCardContent({
    spread: q.get("spread"),
    deck: q.get("deck"),
    cards: q.get("cards"),
    lang: q.get("lang"),
  });
  if (!content) return new Response("not found", { status: 404 });
  const tall = q.get("format") === "portrait";
  const [{ options, serif, sans }, art] = await Promise.all([
    cardFonts(),
    Promise.all(content.cards.map((c) => cardArtSvg(content.deckId, c.id))),
  ]);
  return new ImageResponse(
    tall
      ? portrait(content, art, serif, sans)
      : landscape(content, art, serif, sans),
    {
      width: tall ? 1000 : 1200,
      height: tall ? 1500 : 630,
      ...options,
      headers: { "Cache-Control": CARD_CACHE },
    },
  );
}
