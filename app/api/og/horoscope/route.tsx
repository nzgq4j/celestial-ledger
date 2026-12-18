import { ImageResponse } from "next/og";
import {
  constellationSvg,
  horoscopeCardContent,
  type HoroscopeCardContent,
} from "@/lib/horoscope-card";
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
} from "@/lib/og-blocks";
import {
  CARD_BACKGROUND,
  CARD_CACHE,
  base64Svg,
  cardFonts,
  starField,
} from "@/lib/og-card";

// A daily or weekly horoscope card rendered on the server with next/og: 1200 × 630 for link
// previews (Open Graph and X), or 1000 × 1500 with ?format=portrait for Pinterest. Both show
// the whole reading, as the card the app draws on the device does: the sign, its constellation,
// the period and date, the overview, love, work and money, wellbeing, ratings and lucky number.
export const runtime = "nodejs";

function landscape(c: HoroscopeCardContent, serif: string, sans: string) {
  const W = 1200;
  const H = 630;
  const textW = 680;
  const textH = 520;
  const size = fitSize(c.blocks, textW - 56, textH - 48, 25, 12);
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
          left: 60,
          top: 56,
          width: 340,
          height: 518,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={caps(18, 6)}>CELESTIAL ATLAS</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={base64Svg(constellationSvg(c.slug, 230, 192))}
          width={230}
          height={192}
          alt=""
          style={{ marginTop: 18 }}
        />
        <div
          style={{
            ...pill(15),
            marginTop: 18,
            textAlign: "center",
          }}
        >
          {c.kind.toUpperCase()}
        </div>
        <div
          style={{
            marginTop: 4,
            fontSize: 72,
            lineHeight: 1.05,
            ...gradTitle(sans),
          }}
        >
          {c.name}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 20,
            fontWeight: 600,
            color: "#ffc966",
            textAlign: "center",
          }}
        >
          {c.date}
        </div>
        <div style={{ marginTop: 26, fontSize: 18, color: MUTED }}>
          celestialatlas.app
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 420,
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
          left: 452,
          top: 55,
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

function portrait(c: HoroscopeCardContent, serif: string, sans: string) {
  const W = 1000;
  const H = 1500;
  const textW = 820;
  const size = fitSize(c.blocks, textW - 56, 760 - 48, 34, 16);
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
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={base64Svg(constellationSvg(c.slug, 300, 250))}
        width={300}
        height={250}
        alt=""
        style={{ marginTop: 30 }}
      />
      <div style={{ ...pill(20), marginTop: 26 }}>
        {`${c.kind} · ${c.date}`.toUpperCase()}
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 92,
          ...gradTitle(sans),
          lineHeight: 1.05,
        }}
      >
        {c.name}
      </div>
      <div
        style={{
          marginTop: 30,
          width: textW,
          height: 760,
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
  const q = new URL(request.url).searchParams;
  const content = horoscopeCardContent({
    sign: q.get("sign"),
    period: q.get("period"),
    d: q.get("d"),
    m: q.get("m"),
    lang: q.get("lang"),
  });
  if (!content) return new Response("not found", { status: 404 });
  const tall = q.get("format") === "portrait";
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
