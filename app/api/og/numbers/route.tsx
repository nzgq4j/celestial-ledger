import { ImageResponse } from "next/og";
import {
  numbersCardContent,
  numbersQuery,
  type NumbersCardContent,
} from "@/lib/numbers-card";
import {
  Blocks,
  Frame,
  caps,
  drawStars,
  fitSize,
  PANEL,
  gradTitle,
  pill,
  MUTED,
  VIOLET_BRIGHT,
} from "@/lib/og-blocks";
import {
  CARD_BACKGROUND,
  CARD_CACHE,
  cardFonts,
  starField,
} from "@/lib/og-card";

// A numbers card rendered on the server with next/og: 1200 × 630 for link previews, or
// 1000 × 1500 with ?format=portrait for Pinterest. Like the card the app draws on the device,
// it shows the number (or the three cycle numbers, or both Life Paths), its title and keywords,
// and the whole reading.
export const runtime = "nodejs";

/** The numbers as large gradient figures, with their labels (cycles) or a joiner (compatibility). */
function Figures({
  c,
  size,
  sans,
  labelSize,
  gap,
}: {
  c: NumbersCardContent;
  size: number;
  sans: string;
  labelSize: number;
  gap: number;
}) {
  const figure = (f: NumbersCardContent["figures"][number], i: number) => (
    <div
      key={i}
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      {f.label ? (
        <div style={{ ...caps(labelSize, 2, VIOLET_BRIGHT), marginBottom: 4 }}>
          {f.label.toUpperCase()}
        </div>
      ) : null}
      <div
        style={{
          fontSize: size,
          lineHeight: 1,
          ...gradTitle(sans),
        }}
      >
        {String(f.value)}
      </div>
    </div>
  );
  const items = c.figures.flatMap((f, i) =>
    i > 0 && c.joiner
      ? [
          <div
            key={`j${i}`}
            style={{
              fontSize: Math.round(size * 0.55),
              color: MUTED,
              fontFamily: sans,
              fontWeight: 800,
              lineHeight: 1,
            }}
          >
            {c.joiner}
          </div>,
          figure(f, i),
        ]
      : [figure(f, i)],
  );
  if (c.figures.length === 6) {
    // Lucky numbers: two rows of three, in even columns.
    const row = (from: number) => (
      <div style={{ display: "flex" }}>
        {c.figures.slice(from, from + 3).map((f, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "center",
              width: Math.round(size * 1.3) + gap,
            }}
          >
            {figure(f, i)}
          </div>
        ))}
      </div>
    );
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {row(0)}
        {row(3)}
      </div>
    );
  }
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap }}>{items}</div>
  );
}

function landscape(c: NumbersCardContent, serif: string, sans: string) {
  const W = 1200;
  const H = 630;
  const textW = 640;
  const textH = 530;
  const size = fitSize(c.blocks, textW - 56, textH - 48, 25, 12);
  const three = c.figures.length === 3;
  const six = c.figures.length === 6;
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
        <div
          style={{
            ...pill(13),
            marginTop: 16,
            textAlign: "center",
            justifyContent: "center",
            maxWidth: 380,
          }}
        >
          {c.eyebrow.toUpperCase()}
        </div>
        <div style={{ marginTop: 22, display: "flex" }}>
          <Figures
            c={c}
            size={three ? 86 : six ? 88 : 130}
            sans={sans}
            labelSize={12}
            gap={three ? 22 : 18}
          />
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: c.title.length > 22 ? 36 : 46,
            lineHeight: 1.1,
            ...gradTitle(sans),
            textAlign: "center",
            justifyContent: "center",
            maxWidth: 400,
          }}
        >
          {c.title}
        </div>
        {c.subtitle ? (
          <div
            style={{
              marginTop: 8,
              fontSize: 19,
              fontWeight: 600,
              color: "#ffc966",
              textAlign: "center",
              justifyContent: "center",
              maxWidth: 380,
            }}
          >
            {c.subtitle}
          </div>
        ) : null}
        <div style={{ marginTop: 18, fontSize: 18, color: MUTED }}>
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
          <Blocks blocks={c.blocks} size={size} width={textW - 56} />
        </div>
      </div>
    </div>
  );
}

function portrait(c: NumbersCardContent, serif: string, sans: string) {
  const W = 1000;
  const H = 1500;
  const textW = 820;
  const three = c.figures.length === 3;
  const six = c.figures.length === 6;
  const textH =
    1500 -
    96 -
    36 -
    30 -
    (three ? 200 : six ? 400 : 230) -
    110 -
    (c.subtitle ? 50 : 0) -
    40 -
    150;
  const size = fitSize(c.blocks, textW - 56, textH - 48, 34, 16);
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
        {c.eyebrow.toUpperCase()}
      </div>
      <div style={{ marginTop: 34, display: "flex" }}>
        <Figures
          c={c}
          size={three ? 140 : six ? 170 : 190}
          sans={sans}
          labelSize={18}
          gap={three ? 60 : 30}
        />
      </div>
      <div
        style={{
          marginTop: 24,
          fontSize: 66,
          ...gradTitle(sans),
          textAlign: "center",
          lineHeight: 1.05,
          maxWidth: 840,
          justifyContent: "center",
        }}
      >
        {c.title}
      </div>
      {c.subtitle ? (
        <div
          style={{
            marginTop: 12,
            fontSize: 28,
            fontWeight: 600,
            color: "#ffc966",
            textAlign: "center",
            justifyContent: "center",
            maxWidth: 820,
          }}
        >
          {c.subtitle}
        </div>
      ) : null}
      <div
        style={{
          marginTop: 40,
          width: textW,
          height: textH,
          display: "flex",
          alignItems: "flex-start",
        }}
      >
        <div style={{ ...PANEL, padding: "24px 28px" }}>
          <Blocks blocks={c.blocks} size={size} width={textW - 56} />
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
  const url = new URL(request.url);
  const content = numbersCardContent(numbersQuery(url));
  if (!content) return new Response("not found", { status: 404 });
  const tall = url.searchParams.get("format") === "portrait";
  const { options, serif, sans } = await cardFonts();
  return new ImageResponse(
    tall ? portrait(content, serif, sans) : landscape(content, serif, sans),
    {
      width: tall ? 1000 : 1200,
      height: tall ? 1500 : 630,
      ...options,
      headers: { "Cache-Control": CARD_CACHE },
    },
  );
}
