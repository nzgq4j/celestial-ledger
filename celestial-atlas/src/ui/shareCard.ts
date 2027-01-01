// Social share card for an earned badge: a 1080 × 1080 PNG drawn on the device, in the app's
// indigo, violet and amber style.
// It shows the badge, its name and description, the date earned and the app's
// address. Nothing personal (no name, email or birth data) is put on the card.
import { BAND_PATH, SHIELD_PATH, SHIELD_SHADES, type ShieldColor } from './shieldArt';

export const CARD_SIZE = 1080;

export interface CardContent {
  /** An ionicons data URL (filled icon). */
  icon: string;
  color: ShieldColor;
  name: string;
  desc: string;
  /** Already formatted, such as "Earned December 15, 2026". */
  date: string;
  /** "Badge earned" in the member's language. */
  eyebrow: string;
  /** The metal badge, drawn 64:72. Without it the flat shield is used. */
  art?: HTMLCanvasElement | null;
}

/** The ionicon recoloured for drawing outside the page (classes have no CSS there). */
export function tintIcon(dataUrl: string, color: string): string {
  const svg = decodeURIComponent(dataUrl.replace(/^data:image\/svg\+xml;utf8,/, ''));
  const tinted = svg
    .replace("<svg ", `<svg fill='${color}' stroke='${color}' `)
    .replace(/<[^<>]*class='(ionicon-fill-none|ionicon-stroke-width|ionicon-fill-none ionicon-stroke-width)'[^<>]*>/g, (tag, kind: string) => {
      // Some icons set these themselves; the same attribute twice would make the picture invalid.
      const own = { fill: 'none', 'stroke-width': '32', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const wanted = Object.entries(own).filter(([name]) => (kind === 'ionicon-stroke-width' ? name === 'stroke-width' : true) && !new RegExp(`\\s${name}=`).test(tag));
      return tag.replace(/class='[^']*'/, wanted.map(([name, value]) => `${name}='${value}'`).join(' '));
    })
    .replace(/ class='ionicon'/g, '');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(tinted)}`;
}

/** The shield (earned colours) as an SVG data URL. */
export function shieldSvg(color: ShieldColor): string {
  const [light, dark, band] = SHIELD_SHADES[color];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 72' width='640' height='720'>
<defs><linearGradient id='f' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${light}'/><stop offset='1' stop-color='${dark}'/></linearGradient>
<linearGradient id='r' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#fff6dc'/><stop offset='1' stop-color='${light}'/></linearGradient></defs>
<path d='${SHIELD_PATH}' fill='url(#f)' stroke='url(#r)' stroke-width='3' stroke-linejoin='round'/>
<path d='${BAND_PATH}' fill='${band}' opacity='0.85'/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Split text into lines no wider than `max`, measured by `measure`. */
export function wrapLines(text: string, max: number, measure: (s: string) => number, maxLines = 3): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && measure(next) > max) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last && measure(`${last}…`) > max) last = last.replace(/\s*\S+$/, '');
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

/** A small seeded generator so a badge's star field is the same every time. */
export function seeded(seed: string): () => number {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image failed to load'));
    img.src = src;
  });
}

export const SERIF = "'Cormorant Garamond', Georgia, serif";
export const SANS = "'Work Sans', system-ui, sans-serif";

/** The app's colours, for drawing outside the page (canvas has no CSS variables). */
export const THEME = {
  bgTop: '#1d1458', bg: '#0f0b2a', bgDeep: '#08061c',
  violet: '#8b6cff', violetBright: '#b9a6ff', amber: '#ffb547', gold: '#ffc966',
  ink: '#efe6d2', body: '#d9dce6', muted: '#aeb6cc', grad: ['#ffd25e', '#ff8a2b'] as const,
};

/** A rounded rectangle path. */
export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The amber-to-orange accent gradient across a box, as on the app's titles and buttons. */
export function accentGradient(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): CanvasGradient {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, THEME.grad[0]); g.addColorStop(1, THEME.grad[1]);
  return g;
}

/**
 * The app's backdrop: deep indigo, a violet glow at the top, an orange glow at the bottom, a seeded
 * star field (stars are skipped where `clear` says so) and a rounded violet frame.
 */
export function drawBackdrop(ctx: CanvasRenderingContext2D, W: number, H: number, seed: string, clear: (x: number, y: number) => boolean): void {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, THEME.bgTop); bg.addColorStop(0.45, THEME.bg); bg.addColorStop(1, THEME.bgDeep);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const top = ctx.createRadialGradient(W / 2, 0, 10, W / 2, 0, W * 0.75);
  top.addColorStop(0, 'rgba(139,108,255,0.42)'); top.addColorStop(1, 'rgba(139,108,255,0)');
  ctx.fillStyle = top; ctx.fillRect(0, 0, W, H);
  const bottom = ctx.createRadialGradient(W * 0.2, H, 10, W * 0.2, H, W * 0.8);
  bottom.addColorStop(0, 'rgba(255,138,43,0.24)'); bottom.addColorStop(1, 'rgba(255,138,43,0)');
  ctx.fillStyle = bottom; ctx.fillRect(0, 0, W, H);
  const rand = seeded(seed);
  for (let i = 0; i < 170; i++) {
    const x = rand() * W, y = rand() * H, r = 0.8 + rand() * 1.8, a = 0.25 + rand() * 0.6, gold = rand() > 0.8;
    if (clear(x, y)) continue;
    ctx.globalAlpha = a; ctx.fillStyle = gold ? THEME.gold : THEME.ink;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  roundRect(ctx, 30, 30, W - 60, H - 60, 44);
  ctx.strokeStyle = 'rgba(139,108,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
}

/** "CELESTIAL ATLAS" in letter-spaced gradient capitals, centred at y. */
export function drawBrand(ctx: CanvasRenderingContext2D, W: number, y: number, size = 24): void {
  ctx.save();
  ctx.textAlign = 'center'; ctx.font = `700 ${size}px ${SANS}`; ctx.letterSpacing = `${Math.round(size / 3)}px`;
  const w = ctx.measureText('CELESTIAL ATLAS').width;
  ctx.fillStyle = accentGradient(ctx, W / 2 - w / 2, y - size, w, size);
  ctx.fillText('CELESTIAL ATLAS', W / 2 + size / 6, y);
  ctx.restore();
}

/** A violet pill with letter-spaced capitals, centred at cx (the app's chip). Returns its height. */
export function drawPill(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, size = 22, maxW = 900): number {
  ctx.save();
  ctx.font = `700 ${size}px ${SANS}`; ctx.letterSpacing = `${Math.round(size / 6)}px`;
  const label = wrapLines(text.toUpperCase(), maxW - size * 2, s => ctx.measureText(s).width, 1)[0];
  const w = ctx.measureText(label).width + size * 2, h = Math.round(size * 2);
  roundRect(ctx, cx - w / 2, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(139,108,255,0.2)'; ctx.fill();
  ctx.strokeStyle = 'rgba(139,108,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = THEME.violetBright; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, cx + size / 12, y + h / 2 + 1);
  ctx.restore();
  return h;
}

/** Gradient title text (Work Sans 800), centred at cx; shrinks to fit maxW. */
export function drawGradientTitle(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, size: number, maxW: number): void {
  ctx.save();
  let s = size;
  ctx.font = `800 ${s}px ${SANS}`;
  while (ctx.measureText(text).width > maxW && s > 24) ctx.font = `800 ${--s}px ${SANS}`;
  const w = ctx.measureText(text).width;
  ctx.textAlign = 'center';
  ctx.fillStyle = accentGradient(ctx, cx - w / 2, y - s, w, s);
  ctx.fillText(text, cx, y);
  ctx.restore();
}

/**
 * A section heading as in the app: a bright amber tile holding `glyph` beside a gradient title,
 * centred together at cx with the text baseline at y.
 */
export function drawHeading(ctx: CanvasRenderingContext2D, glyph: string, text: string, cx: number, y: number, size: number, maxW: number): void {
  ctx.save();
  const tile = Math.round(size * 1.15), gap = Math.round(size * 0.3);
  let s = size;
  ctx.font = `800 ${s}px ${SANS}`;
  while (ctx.measureText(text).width > maxW - tile - gap && s > 24) ctx.font = `800 ${--s}px ${SANS}`;
  const tw = ctx.measureText(text).width;
  const x0 = cx - (tile + gap + tw) / 2, ty = y - s * 0.36 - tile / 2;
  roundRect(ctx, x0, ty, tile, tile, tile * 0.3);
  const fill = ctx.createLinearGradient(0, ty, 0, ty + tile);
  fill.addColorStop(0, 'rgba(255,181,71,0.34)'); fill.addColorStop(1, 'rgba(255,181,71,0.08)');
  ctx.shadowColor = 'rgba(255,181,71,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = fill; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,181,71,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = THEME.gold; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `400 ${Math.round(tile * 0.56)}px 'Noto Sans Symbols', ${SANS}`;
  ctx.fillText(glyph, x0 + tile / 2, ty + tile / 2 + 2);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = `800 ${s}px ${SANS}`;
  ctx.fillStyle = accentGradient(ctx, x0 + tile + gap, y - s, tw, s);
  ctx.fillText(text, x0 + tile + gap, y);
  ctx.restore();
}

/** The app's card: a rounded indigo panel with a violet glow at its top and a violet border. */
export function drawPanel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  roundRect(ctx, x, y, w, h, 36);
  ctx.shadowColor = 'rgba(139,108,255,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#1b1545'; ctx.fill();
  ctx.shadowColor = 'transparent';
  const glow = ctx.createRadialGradient(x + w / 2, y, 10, x + w / 2, y, w * 0.7);
  glow.addColorStop(0, 'rgba(139,108,255,0.24)'); glow.addColorStop(1, 'rgba(139,108,255,0)');
  ctx.fillStyle = glow; ctx.fill();
  ctx.strokeStyle = 'rgba(139,108,255,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

/** The site address at the foot of a card. */
export function drawAddress(ctx: CanvasRenderingContext2D, W: number, y: number, size = 24): void {
  ctx.save();
  ctx.textAlign = 'center'; ctx.fillStyle = THEME.muted; ctx.font = `600 ${size}px ${SANS}`;
  ctx.fillText('celestialatlas.app', W / 2, y);
  ctx.restore();
}

/** Draw the card and return it as a PNG. */
export async function renderBadgeCard(c: CardContent): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_SIZE; canvas.height = CARD_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  try {
    await Promise.all([
      document.fonts.load(`800 80px ${SANS}`), document.fonts.load(`400 34px ${SANS}`), document.fonts.load(`700 26px ${SANS}`),
    ]);
  } catch { /* fall back to system fonts */ }

  const C = CARD_SIZE;
  drawBackdrop(ctx, C, C, c.name, (x, y) => x > 90 && x < C - 90 && y > 540 && y < 1030);
  // Soft glow behind the badge, in its own colour.
  const glow = ctx.createRadialGradient(540, 330, 20, 540, 330, 330);
  glow.addColorStop(0, `${SHIELD_SHADES[c.color][0]}66`); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, C, C);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  drawBrand(ctx, C, 112, 26);

  // Badge.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  if (c.art) ctx.drawImage(c.art, 540 - 165, 131, 330, 371);
  else ctx.drawImage(await loadImage(shieldSvg(c.color)), 540 - 150, 150, 300, 338);
  ctx.restore();
  if (!c.art) {
    const icon = await loadImage(tintIcon(c.icon, '#fffaf0'));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    ctx.drawImage(icon, 540 - 58, 150 + 338 * 0.38 - 58, 116, 116);
    ctx.restore();
  }

  drawPill(ctx, c.eyebrow, C / 2, 520, 22);

  ctx.font = `800 80px ${SANS}`;
  const nameLines = wrapLines(c.name, 880, s => ctx.measureText(s).width, 2);
  let y = 660;
  for (const l of nameLines) { drawGradientTitle(ctx, l, C / 2, y, 80, 880); y += 86; }

  ctx.fillStyle = THEME.body; ctx.font = `400 34px ${SANS}`;
  const descLines = wrapLines(c.desc, 820, s => ctx.measureText(s).width, nameLines.length > 1 ? 1 : 3);
  y += 4;
  for (const l of descLines) { ctx.fillText(l, C / 2, y); y += 48; }

  ctx.fillStyle = THEME.gold; ctx.font = `700 30px ${SANS}`;
  ctx.fillText(c.date, C / 2, Math.max(y + 24, 955));
  drawAddress(ctx, C, 1012, 26);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
