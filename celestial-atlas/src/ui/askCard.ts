// Share card for an answer from Ask the Atlas, drawn on the device: the globe with the answer on its
// die, in the app's indigo, violet and amber style. The question is never on it, because it is never typed.
import { SANS, drawAddress, drawBackdrop, drawBrand, drawGradientTitle, wrapLines } from './shareCard';

export interface AskCardContent {
  name: string;
  answer: string;
  /** The globe with its answer, or null where the device cannot draw it. */
  globe: HTMLCanvasElement | null;
}

export async function renderAskCard(c: AskCardContent): Promise<Blob> {
  const W = 1080, H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  try { await Promise.all([document.fonts.load(`800 66px ${SANS}`), document.fonts.load(`700 24px ${SANS}`), document.fonts.load(`600 24px ${SANS}`)]); } catch { /* fall back to system fonts */ }
  drawBackdrop(ctx, W, H, c.name, (x, y) => Math.hypot(x - W / 2, y - 740) < 490);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  drawBrand(ctx, W, 112, 26);
  drawGradientTitle(ctx, c.name, W / 2, 208, 72, W - 180);
  if (c.globe) ctx.drawImage(c.globe, (W - 940) / 2, 740 - 470, 940, 940);
  else {
    ctx.font = `800 84px ${SANS}`;
    const lines = wrapLines(c.answer, W - 200, s => ctx.measureText(s).width, 4);
    lines.forEach((l, i) => drawGradientTitle(ctx, l, W / 2, 740 + (i - (lines.length - 1) / 2) * 100, 84, W - 200));
  }
  drawAddress(ctx, W, H - 62, 26);
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('card not created'))), 'image/png'));
}
