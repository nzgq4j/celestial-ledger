import { ImageResponse } from "next/og";
import {
  constellationSvg,
  horoscopeCardContent,
  type HoroscopeCardContent,
} from "@/lib/horoscope-card";
import {
  CARD_BACKGROUND,
  CARD_CACHE,
  base64Svg,
  cardFonts,
  starField,
} from "@/lib/og-card";

// A daily or weekly horoscope card rendered on the server with next/og: 1200 × 630 for
// link previews (Open Graph and X), or 1000 × 1500 with ?format=portrait for Pinterest.
// It shows the sign, its constellation, the period and date; the reading itself is on the
// card the app draws on the device for its Share button.
export const runtime = "nodejs";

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

function landscape(c: HoroscopeCardContent, serif: string, sans: string) {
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
      {drawStars(starField(W, H, 70, (x, y) => x > 640 || y < 70 || y > 580))}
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
          width: 600,
          height: 490,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={caps(22, 7)}>CELESTIAL ATLAS</div>
        <div style={{ ...caps(22, 5, "#e3c27e"), marginTop: 30 }}>
          {c.kind.toUpperCase()}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 92,
            fontWeight: 600,
            lineHeight: 1,
            color: "#efe6d2",
            fontFamily: serif,
          }}
        >
          {c.name}
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 27,
            fontWeight: 600,
            color: "#c9a35a",
          }}
        >
          {c.date}
        </div>
        <div
          style={{
            marginTop: 22,
            paddingTop: 20,
            borderTop: "1px solid rgba(226,191,112,0.5)",
            fontSize: 27,
            lineHeight: 1.4,
            color: "#c4c9d8",
          }}
        >
          {c.read}
        </div>
        <div style={{ marginTop: 14, fontSize: 22, color: "#8d96b3" }}>
          celestialatlas.app
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 130,
          width: 430,
          height: 370,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={base64Svg(constellationSvg(c.slug, 430, 358))}
          width={430}
          height={358}
          alt=""
        />
      </div>
    </div>
  );
}

function portrait(c: HoroscopeCardContent, serif: string, sans: string) {
  const W = 1000;
  const H = 1500;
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
      }}
    >
      {drawStars(
        starField(
          W,
          H,
          150,
          (x, y) =>
            (y < 760 && !(y > 90 && y < 170 && x > 260 && x < 740)) ||
            x < 60 ||
            x > 940,
        ),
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
      <div style={{ ...caps(28, 9), marginTop: 120 }}>CELESTIAL ATLAS</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={base64Svg(constellationSvg(c.slug, 620, 516))}
        width={620}
        height={516}
        alt=""
        style={{ marginTop: 70 }}
      />
      <div style={{ ...caps(28, 6, "#e3c27e"), marginTop: 80 }}>
        {c.kind.toUpperCase()}
      </div>
      <div
        style={{
          marginTop: 10,
          fontSize: 120,
          fontWeight: 600,
          lineHeight: 1,
          color: "#efe6d2",
          fontFamily: serif,
        }}
      >
        {c.name}
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 34,
          fontWeight: 600,
          color: "#c9a35a",
        }}
      >
        {c.date}
      </div>
      <div
        style={{
          marginTop: 40,
          width: 760,
          textAlign: "center",
          justifyContent: "center",
          fontSize: 34,
          lineHeight: 1.4,
          color: "#c4c9d8",
        }}
      >
        {c.read}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 90,
          fontSize: 28,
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
  const content = horoscopeCardContent({
    sign: q.get("sign"),
    period: q.get("period"),
    d: q.get("d"),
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
