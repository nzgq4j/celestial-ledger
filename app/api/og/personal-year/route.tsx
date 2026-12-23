import { ImageResponse } from "next/og";
import { CARD_FORMATS } from "@/celestial-atlas/src/campaigns/personalYear";
import {
  motifSvg,
  personalYearCardRequest,
  type PersonalYearCardRequest,
} from "@/lib/personal-year-card";
import {
  Frame,
  caps,
  drawStars,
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

// A Personal Year share card, rendered on the server with next/og in five sizes (square,
// portrait, story, Pinterest, link preview). It shows the campaign year, the Personal Year
// number over its linework motif, the title, three theme words and one reflective line. The
// request carries no birth data: /api/og/personal-year?year=2027&n=7&format=square.
export const runtime = "nodejs";

const IVORY = "#f4ecd8";
const GOLD = "#ffc966";

/** The Personal Year number centered over its motif. */
function Emblem({
  r,
  size,
  sans,
}: {
  r: PersonalYearCardRequest;
  size: number;
  sans: string;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={base64Svg(motifSvg(r.n ?? 9))}
        width={size}
        height={size}
        alt=""
        style={{ position: "absolute", left: 0, top: 0, opacity: 0.9 }}
      />
      <div
        style={{
          fontSize: Math.round(size * (r.n === null ? 0.25 : 0.56)),
          lineHeight: 1,
          ...gradTitle(sans),
        }}
      >
        {r.n === null ? String(r.campaign.year) : String(r.n)}
      </div>
    </div>
  );
}

function Texts({
  r,
  k,
  serif,
  sans,
  width,
  align,
}: {
  r: PersonalYearCardRequest;
  k: number;
  serif: string;
  sans: string;
  width: number;
  align: "center" | "flex-start";
}) {
  const textAlign = align === "center" ? "center" : "left";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: align,
        width,
      }}
    >
      <div
        style={{
          fontSize: Math.round(60 * k),
          lineHeight: 1.08,
          ...gradTitle(sans),
          textAlign,
          justifyContent: align,
          maxWidth: width,
        }}
      >
        {r.card.title}
      </div>
      <div
        style={{
          marginTop: Math.round(18 * k),
          fontSize: Math.round(27 * k),
          fontWeight: 600,
          letterSpacing: Math.round(1.5 * k),
          color: GOLD,
          textAlign,
          justifyContent: align,
        }}
      >
        {r.card.themes.filter(Boolean).join("  ·  ")}
      </div>
      <div
        style={{
          marginTop: Math.round(22 * k),
          fontFamily: serif,
          fontWeight: 600,
          fontSize: Math.round(38 * k),
          lineHeight: 1.2,
          color: IVORY,
          textAlign,
          justifyContent: align,
          maxWidth: width,
        }}
      >
        {r.card.statement}
      </div>
    </div>
  );
}

function vertical(
  r: PersonalYearCardRequest,
  W: number,
  H: number,
  serif: string,
  sans: string,
) {
  const k = W / 1080;
  const tall = H / W;
  // Emblem size grows with the card's height so tall formats are not empty.
  const emblem = Math.round(W * (tall > 1.6 ? 0.56 : tall > 1.3 ? 0.46 : 0.4));
  const kt = k * (tall > 1.6 ? 1.12 : 1);
  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        position: "relative",
        background: CARD_BACKGROUND,
        fontFamily: sans,
        padding: `${Math.round(86 * k)}px ${Math.round(80 * k)}px ${Math.round(78 * k)}px`,
      }}
    >
      {drawStars(
        starField(
          W,
          H,
          Math.round(90 * tall),
          (x, y) =>
            y < 64 * k || y > H - 64 * k || x < 56 * k || x > W - 56 * k,
        ),
      )}
      <Frame w={W} h={H} inset={Math.round(30 * k)} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={caps(Math.round(24 * k), Math.round(9 * k))}>
          CELESTIAL ATLAS
        </div>
        <div
          style={{ ...pill(Math.round(21 * k)), marginTop: Math.round(22 * k) }}
        >
          {r.n === null
            ? `NUMEROLOGY · ${r.campaign.year}`
            : `MY ${r.campaign.year} PERSONAL YEAR`}
        </div>
      </div>
      <Emblem r={r} size={emblem} sans={sans} />
      <Texts
        r={r}
        k={kt}
        serif={serif}
        sans={sans}
        width={W - Math.round(180 * k)}
        align="center"
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {r.n === null ? null : (
          <div style={{ fontSize: Math.round(24 * k), color: MUTED }}>
            {`Discover your ${r.campaign.year} Personal Year`}
          </div>
        )}
        <div
          style={{
            marginTop: Math.round(6 * k),
            fontSize: Math.round(26 * k),
            fontWeight: 600,
            color: IVORY,
          }}
        >
          celestialatlas.app
        </div>
      </div>
    </div>
  );
}

function landscape(r: PersonalYearCardRequest, serif: string, sans: string) {
  const W = 1200;
  const H = 630;
  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        alignItems: "center",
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
          width: 470,
          display: "flex",
          justifyContent: "center",
          marginLeft: 40,
        }}
      >
        <Emblem r={r} size={400} sans={sans} />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          width: 620,
        }}
      >
        <div style={caps(18, 6)}>CELESTIAL ATLAS</div>
        <div style={{ ...pill(15), marginTop: 16, marginBottom: 26 }}>
          {r.n === null
            ? `NUMEROLOGY · ${r.campaign.year}`
            : `MY ${r.campaign.year} PERSONAL YEAR`}
        </div>
        <Texts
          r={r}
          k={0.9}
          serif={serif}
          sans={sans}
          width={600}
          align="flex-start"
        />
        <div style={{ marginTop: 30, fontSize: 21, color: MUTED }}>
          {r.n === null
            ? "celestialatlas.app"
            : "Discover yours at celestialatlas.app"}
        </div>
      </div>
    </div>
  );
}

export async function GET(request: Request): Promise<Response> {
  const r = personalYearCardRequest(new URL(request.url));
  if (!r) return new Response("not found", { status: 404 });
  const { w, h } = CARD_FORMATS[r.format];
  const { options, serif, sans } = await cardFonts();
  return new ImageResponse(
    r.format === "landscape"
      ? landscape(r, serif, sans)
      : vertical(r, w, h, serif, sans),
    {
      width: w,
      height: h,
      ...options,
      headers: { "Cache-Control": CARD_CACHE },
    },
  );
}
