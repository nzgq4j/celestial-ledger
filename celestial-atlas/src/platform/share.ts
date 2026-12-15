// Share an image (a badge card) with other apps.
//
// Android app: our own ShareCard plugin (ShareCardPlugin.java) writes the PNG to
// the app's cache and opens Android's share sheet. Builds without the plugin
// (version code 5 and earlier) cannot share, so the button is hidden there.
// Web: the Web Share API with the file when the browser supports it, otherwise
// the PNG is downloaded.
import { Capacitor, registerPlugin } from '@capacitor/core';

interface ShareCardPlugin {
  share(options: { base64: string; filename: string; text: string; title: string }): Promise<{ shared: boolean }>;
}
const ShareCard = registerPlugin<ShareCardPlugin>('ShareCard');

export type ShareOutcome = 'shared' | 'saved' | 'cancelled';

/** Whether this device can share or save a card. */
export function canShareImages(): boolean {
  if (Capacitor.isNativePlatform()) return Capacitor.isPluginAvailable('ShareCard');
  return typeof document !== 'undefined';
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(blob);
  });
}

/** Share `blob` as `filename` with an accompanying line of text and the app's address. */
export async function shareImage(blob: Blob, filename: string, text: string, title: string, url: string): Promise<ShareOutcome> {
  const message = `${text} ${url}`;
  if (Capacitor.isNativePlatform()) {
    const r = await ShareCard.share({ base64: await toBase64(blob), filename, text: message, title });
    return r.shared ? 'shared' : 'cancelled';
  }
  const file = new File([blob], filename, { type: 'image/png' });
  if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, url, title });
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
      throw e;
    }
  }
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
  return 'saved';
}
