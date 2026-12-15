// Share card for a tarot reading, drawn on the device in the badge card's style. It shows the
// drawn cards' own art (turned over when reversed), each card's position and name, and the
// complete "Reading it together". Text is never cut off: it shrinks until it fits. The card is
// 1080 × 1350 for up to five cards and 1080 × 1920 for the larger spreads.
import { layoutSummary } from './horoscopeCard';
import { SANS, SERIF, seeded } from './shareCard';

export interface TarotCardEntry {
  /** "Past — The Fool (Upright)". */
  line: string;
  /** The card art URL for the deck, or null to draw a plain face. */
  art: string | null;
  reversed: boolean;
}

export interface TarotCardContent {
  /** "Tarot reading · The Whimsical Cats". */
  eyebrow: string;
  spread: string;
  cards: TarotCardEntry[];
  cardsHeading: string;
  togetherHeading: string;
  together: string[];
  /** The deck's colours, for faces without art. */
  accent: string;
  panel: string;
}

export const tarotCardHeight = (count: number) => (count > 5 ? 1920 : 1350);

/** Rows and card width for `count` cards in a row band `width` wide. */
export function cardGrid(count: number, width: number) {
  const rows = count > 7 ? 2 : 1;
  const perRow = Math.ceil(count / rows);
  const gap = 14;
  const w = Math.min(170, Math.floor((width - gap * (perRow - 1)) / perRow));
  return { rows, perRow, gap, w, h: Math.round(w * 1.6) };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image failed to load'));
    img.src = src;
  });
}

export async function renderTarotCard(c: TarotCardContent): Promise<Blob> {
  const W = 1080;
  const H = tarotCardHeight(c.cards.length);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  try {
    await Promise.all([document.fonts.load(`600 76px ${SERIF}`), document.fonts.load(`400 28px ${SANS}`), document.fonts.load(`600 24px ${SANS}`)]);
  } catch { /* fall back to system fonts */ }
  const arts = await Promise.all(c.cards.map(e => (e.art ? loadImage(e.art).catch(() => null) : Promise.resolve(null))));

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#16234a'); bg.addColorStop(0.55, '#0d1633'); bg.addColorStop(1, '#070d22');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const rand = seeded(c.spread);
  for (let i = 0; i < 170; i++) {
    const x = rand() * W, y = rand() * H, r = 0.8 + rand() * 1.8, a = 0.25 + rand() * 0.6, gold = rand() > 0.8;
    if (x > 60 && x < W - 60 && y > 60 && y < H - 40) continue; // stars only around the edges
    ctx.globalAlpha = a; ctx.fillStyle = gold ? '#e3c27e' : '#efe6d2';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(201,163,90,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c9a35a'; ctx.font = `600 24px ${SANS}`;
  ctx.letterSpacing = '8px';
  ctx.fillText('CELESTIAL ATLAS', W / 2 + 4, 108);
  ctx.fillStyle = '#e3c27e'; ctx.font = `600 22px ${SANS}`; ctx.letterSpacing = '4px';
  ctx.fillText(c.eyebrow.toUpperCase(), W / 2 + 2, 160);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#efe6d2'; ctx.font = `600 72px ${SERIF}`;
  ctx.fillText(c.spread, W / 2, 238);

  // The drawn cards.
  const band = W - 180;
  const g = cardGrid(c.cards.length, band);
  let top = 280;
  c.cards.forEach((e, i) => {
    const row = Math.floor(i / g.perRow);
    const inRow = Math.min(g.perRow, c.cards.length - row * g.perRow);
    const rowWidth = inRow * g.w + (inRow - 1) * g.gap;
    const x = (W - rowWidth) / 2 + (i % g.perRow) * (g.w + g.gap);
    const y = top + row * (g.h + g.gap);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.translate(x + g.w / 2, y + g.h / 2);
    if (e.reversed) ctx.rotate(Math.PI);
    const img = arts[i];
    if (img) ctx.drawImage(img, -g.w / 2, -g.h / 2, g.w, g.h);
    else {
      ctx.fillStyle = c.panel; ctx.fillRect(-g.w / 2, -g.h / 2, g.w, g.h);
      ctx.strokeStyle = c.accent; ctx.lineWidth = 3; ctx.strokeRect(-g.w / 2 + 6, -g.h / 2 + 6, g.w - 12, g.h - 12);
    }
    ctx.restore();
  });
  top += g.rows * g.h + (g.rows - 1) * g.gap + 20;

  // The cards and the reading, at the largest size that fits.
  const blocks = [
    { kind: 'label' as const, text: c.cardsHeading },
    ...c.cards.map(e => ({ kind: 'text' as const, text: e.line })),
    { kind: 'label' as const, text: c.togetherHeading },
    ...c.together.map(p => ({ kind: 'text' as const, text: p })),
  ];
  const left = 110, width = W - 220, room = H - 120 - top;
  const measure = (font: string, s: string) => { ctx.font = font; return ctx.measureText(s).width; };
  let size = 28;
  let laid = layoutSummary(blocks, size, width, measure);
  while (laid.height > room && size > 14) laid = layoutSummary(blocks, --size, width, measure);
  ctx.textAlign = 'left';
  for (const l of laid.lines) { ctx.font = l.font; ctx.fillStyle = l.color; ctx.fillText(l.text, left, top + l.y); }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8d96b3'; ctx.font = `500 24px ${SANS}`;
  ctx.fillText('celestialatlas.app', W / 2, H - 68);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
