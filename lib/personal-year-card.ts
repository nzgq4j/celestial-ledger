import "server-only";
import {
  CAMPAIGNS,
  CARD_FORMATS,
  isPersonalYearNumber,
  type CardFormat,
  type PersonalYearCampaign,
  type PersonalYearNumber,
} from "@/celestial-atlas/src/campaigns/personalYear";
import {
  PERSONAL_YEAR_CARDS,
  type PersonalYearCard,
} from "@/celestial-atlas/src/campaigns/personalYearContent";

// A Personal Year share card request: /api/og/personal-year?year=2027&n=7&format=square.
// It carries the campaign year, the Personal Year number and the image format: never a birth date.

export interface PersonalYearCardRequest {
  campaign: PersonalYearCampaign;
  /** Null for the campaign's general card (pages that are not about one number). */
  n: PersonalYearNumber | null;
  format: CardFormat;
  card: PersonalYearCard;
}

/** The general card's text: an invitation, with no number of anyone's. */
export const generalCard = (year: number): PersonalYearCard => ({
  title: `Discover Your ${year} Personal Year`,
  themes: ["Free numerology calculator", "", ""],
  statement: "Find the theme numerology associates with your year ahead.",
  motif: "a circle of nine points joined in a star",
});

export function personalYearCardRequest(
  url: URL,
): PersonalYearCardRequest | null {
  const year = Number(url.searchParams.get("year"));
  const raw = url.searchParams.get("n");
  const n = raw === null ? null : Number(raw);
  const f = url.searchParams.get("format") ?? "landscape";
  const campaign = CAMPAIGNS.find((c) => c.year === year);
  if (!campaign || !(f in CARD_FORMATS)) return null;
  if (n !== null && !isPersonalYearNumber(n)) return null;
  return {
    campaign,
    n,
    format: f as CardFormat,
    card: n === null ? generalCard(campaign.year) : PERSONAL_YEAR_CARDS[n],
  };
}

const GOLD = "#ffc966";

/** Fine gold linework for each Personal Year (viewBox 0 0 400 400). */
export function motifSvg(n: PersonalYearNumber): string {
  const c = 200;
  const dot = (x: number, y: number, r = 5) =>
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${GOLD}" stroke="none"/>`;
  const ring = (n: number, r: number, a0 = -90) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((a0 + (360 / n) * i) * Math.PI) / 180;
      return [c + r * Math.cos(a), c + r * Math.sin(a)] as const;
    });
  let body = "";
  switch (n) {
    case 1: {
      const rays = Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const r1 = i % 3 === 0 ? 26 : 22;
        const r2 = i % 3 === 0 ? 70 : 48;
        return `<line x1="${c + r1 * Math.cos(a)}" y1="${170 + r1 * Math.sin(a)}" x2="${c + r2 * Math.cos(a)}" y2="${170 + r2 * Math.sin(a)}"/>`;
      }).join("");
      body = `<line x1="40" y1="285" x2="360" y2="285"/><path d="M 80 285 A 120 120 0 0 1 320 285" opacity="0.55"/><circle cx="200" cy="170" r="14"/>${rays}`;
      break;
    }
    case 2:
      body = `<circle cx="155" cy="200" r="95"/><circle cx="245" cy="200" r="95"/>${dot(200, 200 - 81.2)}${dot(200, 200 + 81.2)}<circle cx="200" cy="200" r="160" opacity="0.35"/>`;
      break;
    case 3: {
      const p = [
        [110, 265],
        [200, 120],
        [292, 240],
      ];
      body = `<polyline points="${p.map((q) => q.join(",")).join(" ")} 110,265" opacity="0.7"/>${p.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16"/>${dot(x, y, 6)}`).join("")}<circle cx="200" cy="200" r="165" opacity="0.3"/>`;
      break;
    }
    case 4:
      body = `<circle cx="200" cy="200" r="155"/><rect x="100" y="100" width="200" height="200"/><rect x="135" y="135" width="130" height="130" opacity="0.5"/>${[
        [100, 100],
        [300, 100],
        [100, 300],
        [300, 300],
      ]
        .map(([x, y]) => dot(x, y))
        .join("")}`;
      break;
    case 5:
      body = `${[0, 60, 120].map((a) => `<ellipse cx="200" cy="200" rx="165" ry="58" transform="rotate(${a} 200 200)"/>`).join("")}<circle cx="200" cy="200" r="12"/>${dot(200, 200, 5)}`;
      break;
    case 6:
      body = `${ring(6, 90)
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="62"/>`)
        .join(
          "",
        )}<circle cx="200" cy="200" r="152" opacity="0.5"/>${dot(200, 200)}`;
      break;
    case 7: {
      const stars = [
        [262, 120],
        [312, 168],
        [290, 236],
        [338, 290],
      ];
      body = `<path d="M 150 110 A 95 95 0 1 0 150 300 A 62 95 0 1 1 150 110 Z"/><polyline points="${stars.map((q) => q.join(",")).join(" ")}" opacity="0.7"/>${stars.map(([x, y]) => dot(x, y)).join("")}`;
      break;
    }
    case 8:
      body = `<circle cx="128" cy="200" r="72"/><circle cx="272" cy="200" r="72"/><ellipse cx="200" cy="200" rx="185" ry="70" opacity="0.55"/>${dot(200, 200)}${dot(56, 200, 4)}${dot(344, 200, 4)}`;
      break;
    case 9: {
      const p = ring(9, 140);
      const star = Array.from({ length: 9 }, (_, i) =>
        p[(i * 4) % 9].map((v) => v.toFixed(1)).join(","),
      ).join(" ");
      body = `<circle cx="200" cy="200" r="140"/><polygon points="${star}" opacity="0.5"/>${p.map(([x, y]) => dot(x, y)).join("")}`;
      break;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><g fill="none" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}
