// Social share card for an earned badge: a 1080 × 1080 PNG drawn on the device.
// It shows the badge, its name and description, the date earned and the app's
// address. Nothing personal (no name, email or birth data) is put on the card.
import type { ShieldColor } from '../state/badges';
import { BAND_PATH, SHIELD_PATH, SHIELD_SHADES } from './shieldArt';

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
}

/** The ionicon recoloured for drawing outside the page (classes have no CSS there). */
export function tintIcon(dataUrl: string, color: string): string {
  const svg = decodeURIComponent(dataUrl.replace(/^data:image\/svg\+xml;utf8,/, ''));
  const tinted = svg
    .replace("<svg ", `<svg fill='${color}' stroke='${color}' `)
    .replace(/class='ionicon-fill-none'/g, "fill='none' stroke-width='32' stroke-linecap='round' stroke-linejoin='round'")
    .replace(/class='ionicon-stroke-width'/g, "stroke-width='32'")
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
function seeded(seed: string): () => number {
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

const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Work Sans', system-ui, sans-serif";

/** Draw the card and return it as a PNG. */
export async function renderBadgeCard(c: CardContent): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_SIZE; canvas.height = CARD_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  try {
    await Promise.all([
      document.fonts.load(`600 92px ${SERIF}`), document.fonts.load(`500 34px ${SANS}`), document.fonts.load(`600 26px ${SANS}`),
    ]);
  } catch { /* fall back to system fonts */ }

  // Night sky.
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_SIZE);
  bg.addColorStop(0, '#16234a'); bg.addColorStop(0.55, '#0d1633'); bg.addColorStop(1, '#070d22');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, CARD_SIZE, CARD_SIZE);
  const rand = seeded(c.name);
  for (let i = 0; i < 140; i++) {
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.fillStyle = rand() > 0.8 ? '#e3c27e' : '#efe6d2';
    const x = rand() * CARD_SIZE, y = rand() * CARD_SIZE, r = 0.8 + rand() * 1.8;
    // Keep the lettering clear: no stars behind the name, description and date.
    if (x > 90 && x < CARD_SIZE - 90 && y > 560 && y < 1030) continue;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Soft glow behind the badge.
  const glow = ctx.createRadialGradient(540, 330, 20, 540, 330, 330);
  glow.addColorStop(0, `${SHIELD_SHADES[c.color][0]}55`); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, CARD_SIZE, CARD_SIZE);
  // Gold frame.
  ctx.strokeStyle = 'rgba(201,163,90,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(36, 36, CARD_SIZE - 72, CARD_SIZE - 72);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c9a35a'; ctx.font = `600 26px ${SANS}`;
  ctx.letterSpacing = '8px';
  ctx.fillText('CELESTIAL ATLAS', CARD_SIZE / 2 + 4, 118);
  ctx.letterSpacing = '0px';

  // Badge.
  const [shield, icon] = await Promise.all([loadImage(shieldSvg(c.color)), loadImage(tintIcon(c.icon, '#fffaf0'))]);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.drawImage(shield, 540 - 160, 160, 320, 360);
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.drawImage(icon, 540 - 62, 160 + 360 * 0.38 - 62, 124, 124);
  ctx.restore();

  ctx.fillStyle = '#e3c27e'; ctx.font = `600 26px ${SANS}`;
  ctx.letterSpacing = '6px';
  ctx.fillText(c.eyebrow.toUpperCase(), CARD_SIZE / 2 + 3, 600);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = '#efe6d2'; ctx.font = `600 92px ${SERIF}`;
  const nameLines = wrapLines(c.name, 900, s => ctx.measureText(s).width, 2);
  let y = 690;
  for (const l of nameLines) { ctx.fillText(l, CARD_SIZE / 2, y); y += 92; }

  ctx.fillStyle = '#c4c9d8'; ctx.font = `400 34px ${SANS}`;
  const descLines = wrapLines(c.desc, 820, s => ctx.measureText(s).width, nameLines.length > 1 ? 1 : 3);
  y += 6;
  for (const l of descLines) { ctx.fillText(l, CARD_SIZE / 2, y); y += 48; }

  ctx.fillStyle = '#c9a35a'; ctx.font = `500 30px ${SANS}`;
  ctx.fillText(c.date, CARD_SIZE / 2, Math.max(y + 24, 960));
  ctx.fillStyle = '#8d96b3'; ctx.font = `500 26px ${SANS}`;
  ctx.fillText('celestialatlas.app', CARD_SIZE / 2, 1010);

  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
