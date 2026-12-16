// Images for a post, prepared in the browser: at most 2000 pixels on the long side and 1 MB (Bluesky's
// limit), as JPEG (PNG kept when it already fits, for transparency).

export interface Prepared { data: string; mime: 'image/jpeg' | 'image/png'; width: number; height: number; preview: string }
export const MAX_BYTES = 1_000_000;
const MAX_SIDE = 2000;

function base64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export async function prepareImage(file: File): Promise<Prepared> {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error('Choose a JPEG, PNG, WebP or GIF image.');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  if (file.type === 'image/png' && scale === 1 && file.size <= MAX_BYTES) {
    bitmap.close();
    return { data: base64(await file.arrayBuffer()), mime: 'image/png', width, height, preview: URL.createObjectURL(file) };
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot prepare images.');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  for (const q of [0.9, 0.82, 0.74, 0.66, 0.58, 0.5, 0.4]) {
    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg', q));
    if (blob && blob.size <= MAX_BYTES)
      return { data: base64(await blob.arrayBuffer()), mime: 'image/jpeg', width, height, preview: URL.createObjectURL(blob) };
  }
  throw new Error('That image is too large even when compressed.');
}
