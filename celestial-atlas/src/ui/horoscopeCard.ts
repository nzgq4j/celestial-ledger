// Share card for a daily or weekly horoscope: a 1080 × 1350 PNG (4:5) drawn on the device, in
// the same style as the badge card. It carries a short but complete summary of the reading:
// the overview, love, work and wellbeing, the week's best day, the ratings and lucky number.
// Text is never cut off: the size steps down until everything fits. Nothing personal: the
// horoscope is for the sun sign.
import { CARD_SIZE, SANS, SERIF, seeded, wrapLines } from './shareCard';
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
  ctx.strokeStyle = 'rgba(212,172,86,0.95)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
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
    ctx.strokeStyle = 'rgba(225,189,107,0.7)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x + px * k, y + py * k, r * 2.2, 0, Math.PI * 2); ctx.stroke();
  });
}

export type Block = { kind: 'text' | 'label' | 'gold'; text: string };

/** Lay the summary out at font size `size`; returns the lines and the height they need. */
export function layoutSummary(blocks: Block[], size: number, width: number, measure: (font: string, s: string) => number) {
  const lines: { font: string; color: string; text: string; y: number }[] = [];
  let y = 0;
  const body = `400 ${size}px ${SANS}`;
  const label = `600 ${Math.round(size * 0.72)}px ${SANS}`;
  const gold = `600 ${size}px ${SANS}`;
  const lead = Math.round(size * 1.42);
  blocks.forEach((b, i) => {
    const font = b.kind === 'label' ? label : b.kind === 'gold' ? gold : body;
    if (b.kind === 'label' && i > 0) y += Math.round(size * 0.7);
    if (b.kind !== 'label' && i > 0 && blocks[i - 1].kind !== 'label') y += Math.round(size * 0.45);
    const step = b.kind === 'label' ? Math.round(size * 1.15) : lead;
    for (const t of wrapLines(b.kind === 'label' ? b.text.toUpperCase() : b.text, width, s => measure(font, s), 99)) {
      y += step;
      lines.push({ font, color: b.kind === 'label' ? '#e3c27e' : b.kind === 'gold' ? '#c9a35a' : '#d3d7e3', text: t, y });
    }
  });
  return { lines, height: y };
}

export async function renderHoroscopeCard(c: HoroscopeCardContent): Promise<Blob> {
  const { width: W, height: H } = HOROSCOPE_CARD;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  try {
    await Promise.all([
      document.fonts.load(`600 88px ${SERIF}`), document.fonts.load(`400 28px ${SANS}`), document.fonts.load(`600 24px ${SANS}`),
      document.fonts.load(`400 60px 'Noto Sans Symbols'`),
    ]);
  } catch { /* fall back to system fonts */ }

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#16234a'); bg.addColorStop(0.55, '#0d1633'); bg.addColorStop(1, '#070d22');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const rand = seeded(c.slug);
  for (let i = 0; i < 160; i++) {
    const x = rand() * W, y = rand() * H, r = 0.8 + rand() * 1.8, a = 0.25 + rand() * 0.6, gold = rand() > 0.8;
    // Keep the lettering clear.
    if ((x > 70 && x < W - 70 && y > 400 && y < H - 40) || (y > 70 && y < 135 && x > 300 && x < 780)) continue;
    ctx.globalAlpha = a; ctx.fillStyle = gold ? '#e3c27e' : '#efe6d2';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(201,163,90,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c9a35a'; ctx.font = `600 24px ${SANS}`;
  ctx.letterSpacing = '8px';
  ctx.fillText('CELESTIAL ATLAS', W / 2 + 4, 108);
  ctx.letterSpacing = '0px';

  // Constellation, with the sign's glyph faint behind it.
  ctx.fillStyle = 'rgba(227,194,126,0.12)'; ctx.font = `400 230px 'Noto Sans Symbols', ${SERIF}`;
  ctx.fillText(c.glyph, W / 2, 330);
  drawConstellation(ctx, c.slug, W / 2 - 160, 140, 320);

  ctx.fillStyle = '#e3c27e'; ctx.font = `600 22px ${SANS}`;
  ctx.letterSpacing = '4px';
  ctx.fillText(wrapLines(c.eyebrow.toUpperCase(), 900, s => ctx.measureText(s).width, 1)[0], W / 2 + 2, 446);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#efe6d2'; ctx.font = `600 84px ${SERIF}`;
  ctx.fillText(c.name, W / 2, 530);

  // The summary, left-aligned, at the largest size that fits between the name and the address.
  const blocks: Block[] = [{ kind: 'text', text: c.overview }];
  if (c.extra) blocks.push({ kind: 'gold', text: c.extra });
  for (const a of c.areas) blocks.push({ kind: 'label', text: a.label }, { kind: 'text', text: a.text });
  blocks.push({ kind: 'label', text: '' }, { kind: 'gold', text: c.footer });
  const left = 110, width = W - 220, top = 560, room = H - 120 - top;
  const measure = (font: string, s: string) => { ctx.font = font; return ctx.measureText(s).width; };
  let size = 30;
  let laid = layoutSummary(blocks, size, width, measure);
  while (laid.height > room && size > 16) laid = layoutSummary(blocks, --size, width, measure);
  ctx.textAlign = 'left';
  for (const l of laid.lines) { ctx.font = l.font; ctx.fillStyle = l.color; ctx.fillText(l.text, left, top + l.y); }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8d96b3'; ctx.font = `500 24px ${SANS}`;
  ctx.fillText('celestialatlas.app', W / 2, H - 68);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
