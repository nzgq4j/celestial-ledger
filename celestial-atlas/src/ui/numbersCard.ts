// Share card for the Numbers page, drawn on the device in the badge card's style: one core number,
// today's cycles, or two Life Paths compared, with the full meaning below. Text is never cut off:
// it shrinks until it fits. 1080 × 1350. Nothing personal is drawn (no name, no birth date).
import { layoutSummary, type Block } from './horoscopeCard';
import { CARD_SIZE, SANS, SERIF, seeded } from './shareCard';

export const NUMBERS_CARD = { width: CARD_SIZE, height: 1350 } as const;

export interface NumbersCardContent {
  /** "Numerology · Life Path". */
  eyebrow: string;
  /** One number, two joined by `joiner`, or labelled columns (cycles). */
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
    await Promise.all([document.fonts.load(`600 200px ${SERIF}`), document.fonts.load(`400 28px ${SANS}`), document.fonts.load(`600 24px ${SANS}`)]);
  } catch { /* fall back to system fonts */ }

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#16234a'); bg.addColorStop(0.55, '#0d1633'); bg.addColorStop(1, '#070d22');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const rand = seeded(`${c.eyebrow}${c.figures.map(f => f.value).join('-')}`);
  for (let i = 0; i < 170; i++) {
    const x = rand() * W, y = rand() * H, r = 0.8 + rand() * 1.8, a = 0.25 + rand() * 0.6, gold = rand() > 0.8;
    if (x > 60 && x < W - 60 && y > 60 && y < H - 40) continue; // stars only around the edges
    ctx.globalAlpha = a; ctx.fillStyle = gold ? '#e3c27e' : '#efe6d2';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(201,163,90,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c9a35a'; ctx.font = `600 24px ${SANS}`; ctx.letterSpacing = '8px';
  ctx.fillText('CELESTIAL ATLAS', W / 2 + 4, 108);
  ctx.fillStyle = '#e3c27e'; ctx.font = `600 22px ${SANS}`; ctx.letterSpacing = '4px';
  ctx.fillText(c.eyebrow.toUpperCase(), W / 2 + 2, 160);
  ctx.letterSpacing = '0px';

  // The numbers.
  let top: number;
  if (c.figures.some(f => f.label)) {
    const col = (W - 180) / c.figures.length;
    c.figures.forEach((f, i) => {
      const x = 90 + col * (i + 0.5);
      ctx.fillStyle = '#c9a35a'; ctx.font = `600 20px ${SANS}`; ctx.letterSpacing = '3px';
      ctx.fillText((f.label ?? '').toUpperCase(), x + 1.5, 232);
      ctx.letterSpacing = '0px';
      ctx.fillStyle = '#e3c27e'; ctx.font = `600 140px ${SERIF}`;
      ctx.fillText(String(f.value), x, 370);
    });
    top = 370;
  } else {
    ctx.fillStyle = '#e3c27e'; ctx.font = `600 ${c.figures.length > 1 ? 170 : 210}px ${SERIF}`;
    const text = c.figures.map(f => f.value).join(` ${c.joiner ?? '&'} `);
    ctx.fillText(text, W / 2, 380);
    top = 380;
  }
  ctx.fillStyle = '#efe6d2'; ctx.font = `600 60px ${SERIF}`;
  ctx.fillText(c.title, W / 2, top + 88, W - 180);
  top += 88;
  if (c.subtitle) {
    ctx.fillStyle = '#c9a35a'; ctx.font = `600 26px ${SANS}`;
    ctx.fillText(c.subtitle, W / 2, top + 50, W - 180);
    top += 50;
  }
  top += 30;

  // The meaning, at the largest size that fits.
  const left = 110, width = W - 220, room = H - 120 - top;
  const measure = (font: string, s: string) => { ctx.font = font; return ctx.measureText(s).width; };
  let size = 30;
  let laid = layoutSummary(c.blocks, size, width, measure);
  while (laid.height > room && size > 14) laid = layoutSummary(c.blocks, --size, width, measure);
  ctx.textAlign = 'left';
  for (const l of laid.lines) { ctx.font = l.font; ctx.fillStyle = l.color; ctx.fillText(l.text, left, top + l.y); }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8d96b3'; ctx.font = `500 24px ${SANS}`;
  ctx.fillText('celestialatlas.app', W / 2, H - 68);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
