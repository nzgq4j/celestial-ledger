import { ImageResponse } from "next/og";
import {
  cardArtSvg,
  tarotCardContent,
  type TarotCardContent,
} from "@/lib/tarot-card";
import {
  Blocks,
  Frame,
  caps,
  drawStars,
  fitSize,
  type TextBlock,
  PANEL,
  gradTitle,
  pill,
  MUTED,
} from "@/lib/og-blocks";
import {
  CARD_BACKGROUND,
  CARD_CACHE,
  base64Svg,
  cardFonts,
  starField,
} from "@/lib/og-card";

// A tarot reading card rendered on the server with next/og: 1200 × 630 for link previews, or
// 1000 × 1500 with ?format=portrait for Pinterest. Like the card the app draws on the device,
// it shows the drawn cards' art from the deck (turned over when reversed), the spread and deck,
// each card in its position, and the whole "Reading it together".
export const runtime = "nodejs";

type Art = (string | null)[];

/** The cards and the reading, as on the device card. */
const readingBlocks = (c: TarotCardContent): TextBlock[] => [
  { kind: "label", text: c.cardsHeading },
  ...c.cards.map((x) => ({
    kind: "text" as const,
    text: `${x.position} — ${x.name} (${x.orientation})`,
  })),
  { kind: "label", text: c.togetherHeading },
  ...c.together.map((p) => ({ kind: "text" as const, text: p })),
];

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
  const blocks = readingBlocks(c);
  const textW = 640;
  const textH = 530;
  const size = fitSize(blocks, textW - 56, textH - 48, 23, 11);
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
      {drawStars(
        starField(W, H, 60, (x, y) => y < 50 || y > 585 || x < 50 || x > 1150),
      )}
      <Frame w={W} h={H} inset={28} />
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 52,
          width: 400,
          height: 526,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={caps(18, 6)}>CELESTIAL ATLAS</div>
        <div style={{ ...pill(14), marginTop: 16 }}>
          {c.eyebrow.toUpperCase()}
        </div>
        <div
          style={{
            marginTop: 4,
            fontSize: c.spread.length > 18 ? 44 : 56,
            lineHeight: 1.05,
            ...gradTitle(sans),
            textAlign: "center",
            justifyContent: "center",
            maxWidth: 400,
          }}
        >
          {c.spread}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 20,
            fontWeight: 600,
            color: "#ffc966",
          }}
        >
          {c.deck}
        </div>
        <div style={{ marginTop: 18, display: "flex" }}>
          {cardRows(c, art, 380, c.cards.length === 1 ? 170 : 120)}
        </div>
        <div style={{ marginTop: 16, fontSize: 18, color: MUTED }}>
          celestialatlas.app
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 478,
          top: 70,
          width: 1,
          height: 490,
          background: "rgba(139,108,255,0.45)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 506,
          top: 50,
          width: textW,
          height: textH,
          display: "flex",
          alignItems: "center",
        }}
      >
        <div style={{ ...PANEL, padding: "24px 28px" }}>
          <Blocks blocks={blocks} size={size} width={textW - 56} />
        </div>
      </div>
    </div>
  );
}

function portrait(c: TarotCardContent, art: Art, serif: string, sans: string) {
  const W = 1000;
  const H = 1500;
  const blocks = readingBlocks(c);
  const textW = 820;
  const artW = c.cards.length === 1 ? 200 : c.cards.length > 7 ? 96 : 150;
  const rows = c.cards.length > 7 ? 2 : 1;
  const perRow = Math.ceil(c.cards.length / rows);
  const cardW = Math.min(artW, Math.floor((820 - 10 * (perRow - 1)) / perRow));
  const artH = rows * Math.round(cardW * 1.6) + (rows - 1) * 10;
  const textH = 1500 - 96 - 36 - 34 - 92 - 12 - 30 - 28 - artH - 34 - 140;
  const size = fitSize(blocks, textW - 56, textH - 48, 32, 14);
  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        background: CARD_BACKGROUND,
        fontFamily: sans,
        paddingTop: 96,
      }}
    >
      {drawStars(
        starField(W, H, 140, (x, y) => y < 70 || y > 1440 || x < 60 || x > 940),
      )}
      <Frame w={W} h={H} inset={34} />
      <div style={caps(24, 9)}>CELESTIAL ATLAS</div>
      <div style={{ ...pill(20), marginTop: 26 }}>
        {`${c.eyebrow} · ${c.deck}`.toUpperCase()}
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 76,
          ...gradTitle(sans),
          textAlign: "center",
          lineHeight: 1.05,
          maxWidth: 840,
          justifyContent: "center",
        }}
      >
        {c.spread}
      </div>
      <div style={{ marginTop: 30, display: "flex" }}>
        {cardRows(c, art, 820, artW)}
      </div>
      <div
        style={{
          marginTop: 34,
          width: textW,
          height: textH,
          display: "flex",
          alignItems: "flex-start",
        }}
      >
        <div style={{ ...PANEL, padding: "24px 28px" }}>
          <Blocks blocks={blocks} size={size} width={textW - 56} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 72,
          fontSize: 26,
          color: MUTED,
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
