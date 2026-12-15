// Share an image (a badge card) with other apps.
//
// Web: the Web Share API with the file when the browser supports it, otherwise
// the PNG is downloaded.
// Android app: Android's in-app web view has no share sheet, so the app opens the
// share page (/m/share/badge) in Chrome with the Browser plugin every build already
// has; Chrome shares or saves the card. Builds that include our own ShareCard
// plugin (ShareCardPlugin.java) share straight from the app instead.
import { Browser } from '@capacitor/browser';
import { Capacitor, registerPlugin } from '@capacitor/core';

interface ShareCardPlugin {
  share(options: { base64: string; filename: string; text: string; title: string }): Promise<{ shared: boolean }>;
}
const ShareCard = registerPlugin<ShareCardPlugin>('ShareCard');

export type ShareOutcome = 'shared' | 'saved' | 'cancelled';

/** How this device shares a card: straight from the page, through the app's plugin, or on the share page in Chrome. */
export function shareMode(): 'web' | 'plugin' | 'browser' {
  if (!Capacitor.isNativePlatform()) return 'web';
  return Capacitor.isPluginAvailable('ShareCard') ? 'plugin' : 'browser';
}

/** Open the share page in Chrome (a Custom Tab), for app builds without the plugin. */
export async function openSharePage(url: string): Promise<void> {
  await Browser.open({ url, presentationStyle: 'popover' });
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
