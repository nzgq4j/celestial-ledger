import { ImageResponse } from "next/og";
import {
  numbersCardContent,
  numbersQuery,
  type NumbersCardContent,
} from "@/lib/numbers-card";
import { Blocks, Frame, caps, drawStars, fitSize } from "@/lib/og-blocks";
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

/** The numbers as large gold figures, with their labels (cycles) or a joiner (compatibility). */
function Figures({
  c,
  size,
  serif,
  labelSize,
  gap,
}: {
  c: NumbersCardContent;
  size: number;
  serif: string;
  labelSize: number;
  gap: number;
}) {
  const figure = (f: NumbersCardContent["figures"][number], i: number) => (
    <div
      key={i}
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      {f.label ? (
        <div style={{ ...caps(labelSize, 2, "#e3c27e"), marginBottom: 4 }}>
          {f.label.toUpperCase()}
        </div>
      ) : null}
      <div
        style={{
          fontSize: size,
          fontWeight: 600,
          lineHeight: 1,
          color: "#e3c27e",
          fontFamily: serif,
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
              color: "#8d96b3",
              fontFamily: serif,
              lineHeight: 1,
            }}
          >
            {c.joiner}
          </div>,
          figure(f, i),
        ]
      : [figure(f, i)],
  );
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap }}>{items}</div>
  );
}

function landscape(c: NumbersCardContent, serif: string, sans: string) {
  const W = 1200;
  const H = 630;
  const textW = 640;
  const textH = 530;
  const size = fitSize(c.blocks, textW, textH, 25, 12);
  const three = c.figures.length === 3;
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
            ...caps(15, 3, "#e3c27e"),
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
            size={three ? 86 : 130}
            serif={serif}
            labelSize={12}
            gap={three ? 22 : 18}
          />
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: c.title.length > 22 ? 36 : 46,
            fontWeight: 600,
            lineHeight: 1.1,
            color: "#efe6d2",
            fontFamily: serif,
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
              color: "#c9a35a",
              textAlign: "center",
              justifyContent: "center",
              maxWidth: 380,
            }}
          >
            {c.subtitle}
          </div>
        ) : null}
        <div style={{ marginTop: 18, fontSize: 18, color: "#8d96b3" }}>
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
          background: "rgba(201,163,90,0.35)",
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
        <Blocks blocks={c.blocks} size={size} width={textW} />
      </div>
    </div>
  );
}

function portrait(c: NumbersCardContent, serif: string, sans: string) {
  const W = 1000;
  const H = 1500;
  const textW = 820;
  const three = c.figures.length === 3;
  const textH =
    1500 -
    96 -
    36 -
    30 -
    (three ? 200 : 230) -
    110 -
    (c.subtitle ? 50 : 0) -
    40 -
    150;
  const size = fitSize(c.blocks, textW, textH, 34, 16);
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
      <div style={{ ...caps(22, 5, "#e3c27e"), marginTop: 26 }}>
        {c.eyebrow.toUpperCase()}
      </div>
      <div style={{ marginTop: 34, display: "flex" }}>
        <Figures
          c={c}
          size={three ? 140 : 190}
          serif={serif}
          labelSize={18}
          gap={three ? 60 : 30}
        />
      </div>
      <div
        style={{
          marginTop: 24,
          fontSize: 66,
          fontWeight: 600,
          color: "#efe6d2",
          fontFamily: serif,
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
            color: "#c9a35a",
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
        <Blocks blocks={c.blocks} size={size} width={textW} />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 72,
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
