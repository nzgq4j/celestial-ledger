// Share an image (a badge card) with other apps.
//
// The card is always drawn on the device (src/ui/shareCard.ts) and never uploaded.
// It is sent the same way as Polar Lights' shareOut, best first:
//   1. the system share sheet with the image, text and link (Web Share API);
//   2. Android's share sheet through our ShareCard plugin, in app builds that have it;
//   3. the share sheet with the text and link only;
//   4. otherwise the text and link are copied (and, on the website, the image is downloaded).
// The link opens the badge's page, whose preview image on social sites is the same
// card rendered on the server (app/api/og/badge), so a shared link still shows it.
import { App } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { API_BASE } from './api';

interface ShareCardPlugin {
  share(options: { base64: string; filename: string; text: string; title: string }): Promise<{ shared: boolean }>;
}
const ShareCard = registerPlugin<ShareCardPlugin>('ShareCard');

export type ShareOutcome = 'shared' | 'cancelled' | 'copied' | 'saved';
export type ShareRoute = 'web_share' | 'plugin' | 'text' | 'clipboard' | 'download';

function canShareFile(file: File): boolean {
  try { return typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }); }
  catch { return false; }
}

/** How a card is sent from here (see the order above). */
export function shareRoute(file: File): ShareRoute {
  if (canShareFile(file)) return 'web_share';
  if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('ShareCard')) return 'plugin';
  if (typeof navigator.share === 'function') return 'text';
  return Capacitor.isNativePlatform() ? 'clipboard' : 'download';
}

/** What the share window's image button can do here: open a share sheet, save the file, or nothing. */
export function imageAction(file: File): 'share' | 'save' | null {
  const r = shareRoute(file);
  return r === 'web_share' || r === 'plugin' ? 'share' : r === 'download' ? 'save' : null;
}

let reported = false;
/** Tell the server log, once per app start, how this app's web view sent a card (no content, no account). */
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

/** Copy text, with the older copy command where the Clipboard API is refused (some web views). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.appendChild(area); area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

/** Send the card `blob` (saved as `filename`) with a line of text and a link to the badge's page. */
export async function shareImage(blob: Blob, filename: string, text: string, title: string, url: string): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: 'image/png' });
  const route = shareRoute(file);
  reportRoute(route);
  switch (route) {
    case 'web_share':
      try { await navigator.share({ files: [file], text, url, title }); return 'shared'; }
      catch (e) { if (isAbort(e)) return 'cancelled'; throw e; }
    case 'plugin': {
      const r = await ShareCard.share({ base64: await toBase64(blob), filename, text: `${text} ${url}`, title });
      return r.shared ? 'shared' : 'cancelled';
    }
    case 'text':
      try { await navigator.share({ text, url, title }); return 'shared'; }
      catch (e) { if (isAbort(e)) return 'cancelled'; throw e; }
    case 'clipboard':
      if (await copyText(`${text} ${url}`)) return 'copied';
      throw new Error('copy failed');
    case 'download': {
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      await copyText(`${text} ${url}`);
      return 'saved';
    }
  }
}
