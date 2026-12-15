// Share an image (a badge card) with other apps.
//
// The card is always drawn on the device. It is handed to the system share sheet
// through the Web Share API wherever the page (or the app's web view) offers it;
// see shareRoute() for the fallbacks.
import { Browser } from '@capacitor/browser';
import { App } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { API_BASE } from './api';

interface ShareCardPlugin {
  share(options: { base64: string; filename: string; text: string; title: string }): Promise<{ shared: boolean }>;
}
const ShareCard = registerPlugin<ShareCardPlugin>('ShareCard');

export type ShareOutcome = 'shared' | 'saved' | 'cancelled' | 'opened';
export type ShareRoute = 'web_share' | 'plugin' | 'browser' | 'download';

function fileCanBeShared(file: File): boolean {
  try { return typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }); }
  catch { return false; }
}

/**
 * How a card is shared here, best first: the page's own share sheet (Web Share API, which hands the
 * image to Android's share sheet), then the app's ShareCard plugin, then the share page in Chrome
 * (app builds whose web view cannot share files), then a download (other browsers).
 */
export function shareRoute(file: File): ShareRoute {
  if (fileCanBeShared(file)) return 'web_share';
  if (!Capacitor.isNativePlatform()) return 'download';
  return Capacitor.isPluginAvailable('ShareCard') ? 'plugin' : 'browser';
}

let reported = false;
/** Tell the server log, once per app start, what this app's web view offers for sharing (no content, no account). */
function reportRoute(route: ShareRoute): void {
  if (reported || !Capacitor.isNativePlatform()) return;
  reported = true;
  void (async () => {
    let nativeVersion: string | undefined;
    try { const info = await App.getInfo(); nativeVersion = `${info.version} (${info.build})`.replace(/[^0-9A-Za-z.() -]/g, '').slice(0, 20); } catch { /* unknown */ }
    await fetch(`${API_BASE}/api/app/diagnostics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'badge_share',
        webShare: typeof navigator.share === 'function',
        canShareFiles: route === 'web_share',
        plugin: Capacitor.isPluginAvailable('ShareCard'),
        route,
        nativeVersion,
      }),
      cache: 'no-store',
      keepalive: true,
    });
  })().catch(() => undefined);
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Share `blob` as `filename` with a line of text and the app's address. `sharePage` is the
 * share page for this card, used only by app builds that can do nothing else.
 */
export async function shareImage(blob: Blob, filename: string, text: string, title: string, url: string, sharePage: string): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: 'image/png' });
  const route = shareRoute(file);
  reportRoute(route);
  switch (route) {
    case 'web_share':
      try {
        await navigator.share({ files: [file], text, url, title });
        return 'shared';
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
        throw e;
      }
    case 'plugin': {
      const r = await ShareCard.share({ base64: await toBase64(blob), filename, text: `${text} ${url}`, title });
      return r.shared ? 'shared' : 'cancelled';
    }
    case 'browser':
      await Browser.open({ url: sharePage, presentationStyle: 'popover' });
      return 'opened';
    case 'download': {
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      return 'saved';
    }
  }
}
