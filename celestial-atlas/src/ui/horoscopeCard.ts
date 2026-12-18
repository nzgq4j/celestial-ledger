// Share card for a daily or weekly horoscope: a 1080 × 1350 PNG (4:5) drawn on the device, in
// the app's indigo, violet and amber style, like the badge card. It carries a short but complete summary of the reading:
// the overview, love, work and wellbeing, the week's best day, the ratings and lucky number.
// Text is never cut off: the size steps down until everything fits. Nothing personal: the
// horoscope is for the sun sign.
import { CARD_SIZE, SANS, THEME, drawAddress, drawBackdrop, drawBrand, drawHeading, drawPanel, drawPill, wrapLines } from './shareCard';

/** Text presentation (not emoji) for zodiac and other symbols. */
export const asText = (glyph: string) => `${glyph.replace(/\uFE0F|\uFE0E/g, '')}\uFE0E`;
import { CONSTELLATIONS, type SignSlug } from './signArt';

export const HOROSCOPE_CARD = { width: CARD_SIZE, height: 1350 } as const;

export interface HoroscopeCardContent {
  slug: SignSlug;
  glyph: string;
  name: string;
  /** "Daily horoscope · Tuesday, December 15", in the member's language. */
  eyebrow: string;
  overview: string;
  /** The week's best day, when there is one. */
  extra: string | null;
  /** Love, Work and money, Wellbeing: label and text. */
  areas: { label: string; text: string }[];
  /** "Love 4/5 · Work 3/5 · Energy 5/5 · Lucky number 7". */
  footer: string;
}

/** Draw the constellation (a 100 × 82 figure) into the box at x, y, width w. */
export function drawConstellation(ctx: CanvasRenderingContext2D, slug: SignSlug, x: number, y: number, w: number): void {
  const k = w / 100;
  const { points, edges } = CONSTELLATIONS[slug];
  ctx.strokeStyle = 'rgba(255,201,102,0.95)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const [a, b] of edges) {
    ctx.beginPath();
    ctx.moveTo(x + points[a][0] * k, y + points[a][1] * k);
    ctx.lineTo(x + points[b][0] * k, y + points[b][1] * k);
    ctx.stroke();
  }
  points.forEach(([px, py], i) => {
    const r = i % 3 === 0 ? 6.5 : 5;
    ctx.fillStyle = '#fff7df';
    ctx.beginPath(); ctx.arc(x + px * k, y + py * k, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(185,166,255,0.75)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x + px * k, y + py * k, r * 2.2, 0, Math.PI * 2); ctx.stroke();
  });
}

export type Block = { kind: 'text' | 'label' | 'gold'; text: string };

/** Lay the summary out at font size `size`; returns the lines and the height they need. */
export function layoutSummary(blocks: Block[], size: number, width: number, measure: (font: string, s: string) => number) {
  const lines: { font: string; color: string; text: string; y: number }[] = [];
  let y = 0;
  const body = `400 ${size}px ${SANS}`;
  const label = `700 ${Math.round(size * 0.72)}px ${SANS}`;
  const gold = `600 ${size}px ${SANS}`;
  const lead = Math.round(size * 1.42);
  blocks.forEach((b, i) => {
    const font = b.kind === 'label' ? label : b.kind === 'gold' ? gold : body;
    if (b.kind === 'label' && i > 0) y += Math.round(size * 0.7);
    if (b.kind !== 'label' && i > 0 && blocks[i - 1].kind !== 'label') y += Math.round(size * 0.45);
    const step = b.kind === 'label' ? Math.round(size * 1.15) : lead;
    for (const t of wrapLines(b.kind === 'label' ? b.text.toUpperCase() : b.text, width, s => measure(font, s), 99)) {
      y += step;
      lines.push({ font, color: b.kind === 'label' ? THEME.amber : b.kind === 'gold' ? THEME.gold : THEME.body, text: t, y });
    }
  });
  return { lines, height: y };
}

/**
 * The summary in a card panel between `top` and `bottom`: laid out at the largest size from `max`
 * down that fits, with the panel sized to the text and centred in the space.
 */
export function drawSummaryPanel(ctx: CanvasRenderingContext2D, blocks: Block[], W: number, top: number, bottom: number, max: number, min: number): void {
  const padX = 48, padY = 40, left = 64 + padX, width = W - 128 - padX * 2;
  const measure = (font: string, s: string) => { ctx.font = font; return ctx.measureText(s).width; };
  const room = bottom - top - padY * 2;
  let size = max;
  let laid = layoutSummary(blocks, size, width, measure);
  while (laid.height > room && size > min) laid = layoutSummary(blocks, --size, width, measure);
  const h = laid.height + padY * 2 + Math.round(size * 0.35);
  const y0 = top + Math.max(0, (bottom - top - h) / 2);
  drawPanel(ctx, 64, y0, W - 128, h);
  ctx.textAlign = 'left';
  const base = y0 + padY - Math.round(size * 0.2);
  for (const l of laid.lines) { ctx.font = l.font; ctx.fillStyle = l.color; ctx.fillText(l.text, left, base + l.y); }
}

export async function renderHoroscopeCard(c: HoroscopeCardContent): Promise<Blob> {
  const { width: W, height: H } = HOROSCOPE_CARD;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  try {
    await Promise.all([
      document.fonts.load(`800 84px ${SANS}`), document.fonts.load(`400 28px ${SANS}`), document.fonts.load(`700 24px ${SANS}`),
      document.fonts.load(`400 60px 'Noto Sans Symbols'`),
    ]);
  } catch { /* fall back to system fonts */ }

  drawBackdrop(ctx, W, H, c.slug, (x, y) => (x > 60 && x < W - 60 && y > 380) || (y > 70 && y < 135 && x > 300 && x < 780));
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  drawBrand(ctx, W, 104);

  // Constellation, with the sign's glyph faint behind it.
  ctx.fillStyle = 'rgba(185,166,255,0.14)'; ctx.font = `400 220px 'Noto Sans Symbols', ${SANS}`;
  ctx.fillText(asText(c.glyph), W / 2, 318);
  drawConstellation(ctx, c.slug, W / 2 - 150, 136, 300);

  drawPill(ctx, c.eyebrow, W / 2, 390, 21);
  drawHeading(ctx, asText(c.glyph), c.name, W / 2, 530, 78, W - 200);

  // The summary in a card panel, at the largest size that fits.
  const blocks: Block[] = [{ kind: 'text', text: c.overview }];
  if (c.extra) blocks.push({ kind: 'gold', text: c.extra });
  for (const a of c.areas) blocks.push({ kind: 'label', text: a.label }, { kind: 'text', text: a.text });
  blocks.push({ kind: 'label', text: '' }, { kind: 'gold', text: c.footer });
  drawSummaryPanel(ctx, blocks, W, 572, H - 104, 30, 16);

  drawAddress(ctx, W, H - 62);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
