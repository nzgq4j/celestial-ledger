// Share card for a tarot reading, drawn on the device in the app's indigo, violet and amber style. It shows the
// drawn cards' own art (turned over when reversed), each card's position and name, and the
// complete "Reading it together". Text is never cut off: it shrinks until it fits. The card is
// 1080 × 1350 for up to five cards and 1080 × 1920 for the larger spreads.
import { drawSummaryPanel } from './horoscopeCard';
import { SANS, drawAddress, drawBackdrop, drawBrand, drawGradientTitle, drawPill } from './shareCard';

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
    await Promise.all([document.fonts.load(`800 68px ${SANS}`), document.fonts.load(`400 28px ${SANS}`), document.fonts.load(`700 24px ${SANS}`)]);
  } catch { /* fall back to system fonts */ }
  const arts = await Promise.all(c.cards.map(e => (e.art ? loadImage(e.art).catch(() => null) : Promise.resolve(null))));

  drawBackdrop(ctx, W, H, c.spread, (x, y) => x > 60 && x < W - 60 && y > 60 && y < H - 40);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  drawBrand(ctx, W, 104);
  drawPill(ctx, c.eyebrow, W / 2, 128, 21);
  drawGradientTitle(ctx, c.spread, W / 2, 246, 66, W - 180);

  // The drawn cards.
  const band = W - 180;
  const g = cardGrid(c.cards.length, band);
  let top = 286;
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
  top += g.rows * g.h + (g.rows - 1) * g.gap + 34;

  // The cards and the reading in a card panel, at the largest size that fits.
  const blocks = [
    { kind: 'label' as const, text: c.cardsHeading },
    ...c.cards.map(e => ({ kind: 'text' as const, text: e.line })),
    { kind: 'label' as const, text: c.togetherHeading },
    ...c.together.map(p => ({ kind: 'text' as const, text: p })),
  ];
  drawSummaryPanel(ctx, blocks, W, top, H - 104, 28, 14);

  drawAddress(ctx, W, H - 62);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
