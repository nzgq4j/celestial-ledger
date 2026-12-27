// Share card for the Numbers page, drawn on the device in the app's indigo, violet and amber style: one core number,
// today's cycles, the day's lucky numbers, or two Life Paths compared, with the full meaning below. Text is never cut off:
// it shrinks until it fits. 1080 × 1350. Nothing personal is drawn (no name, no birth date).
import { drawSummaryPanel, type Block } from './horoscopeCard';
import { CARD_SIZE, SANS, THEME, accentGradient, drawAddress, drawBackdrop, drawBrand, drawPill } from './shareCard';

export const NUMBERS_CARD = { width: CARD_SIZE, height: 1350 } as const;

export interface NumbersCardContent {
  /** "Numerology · Life Path". */
  eyebrow: string;
  /** One number, two joined by `joiner`, labelled columns (cycles), or six (lucky numbers) in two rows. */
  figures: { value: number; label?: string }[];
  joiner?: string;
  title: string;
  /** Keywords, or the compatibility score. */
  subtitle?: string;
  blocks: Block[];
}

export async function renderNumbersCard(c: NumbersCardContent): Promise<Blob> {
  const W = NUMBERS_CARD.width, H = NUMBERS_CARD.height;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  try {
    await Promise.all([document.fonts.load(`800 200px ${SANS}`), document.fonts.load(`400 28px ${SANS}`), document.fonts.load(`700 24px ${SANS}`)]);
  } catch { /* fall back to system fonts */ }

  drawBackdrop(ctx, W, H, `${c.eyebrow}${c.figures.map(f => f.value).join('-')}`, (x, y) => x > 60 && x < W - 60 && y > 60 && y < H - 40);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  drawBrand(ctx, W, 104);
  drawPill(ctx, c.eyebrow, W / 2, 132, 21);

  // The numbers, in the accent gradient.
  const big = (text: string, x: number, y: number, size: number) => {
    ctx.font = `800 ${size}px ${SANS}`;
    const w = ctx.measureText(text).width;
    ctx.fillStyle = accentGradient(ctx, x - w / 2, y - size * 0.8, w, size * 0.8);
    ctx.fillText(text, x, y);
  };
  let top: number;
  if (c.figures.some(f => f.label)) {
    const col = (W - 180) / c.figures.length;
    c.figures.forEach((f, i) => {
      const x = 90 + col * (i + 0.5);
      ctx.fillStyle = THEME.violetBright; ctx.font = `700 20px ${SANS}`; ctx.letterSpacing = '3px';
      ctx.fillText((f.label ?? '').toUpperCase(), x + 1.5, 250);
      ctx.letterSpacing = '0px';
      big(String(f.value), x, 380, 140);
    });
    top = 380;
  } else if (c.figures.length === 6) {
    c.figures.forEach((f, i) => big(String(f.value), W / 2 + ((i % 3) - 1) * 270, i < 3 ? 370 : 560, 170));
    top = 575;
  } else {
    big(c.figures.map(f => f.value).join(` ${c.joiner ?? '&'} `), W / 2, 400, c.figures.length > 1 ? 170 : 210);
    top = 400;
  }
  ctx.fillStyle = THEME.ink; ctx.font = `800 58px ${SANS}`;
  ctx.fillText(c.title, W / 2, top + 84, W - 180);
  top += 84;
  if (c.subtitle) {
    ctx.fillStyle = THEME.gold; ctx.font = `700 26px ${SANS}`;
    ctx.fillText(c.subtitle, W / 2, top + 48, W - 180);
    top += 48;
  }
  top += 34;

  // The meaning in a card panel, at the largest size that fits.
  drawSummaryPanel(ctx, c.blocks, W, top, H - 104, 30, 14);

  drawAddress(ctx, W, H - 62);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
