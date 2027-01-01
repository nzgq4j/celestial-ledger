import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import type { Period } from '../engine/atlas';
import type { Route } from '../state/router';
import { SIGN_SLUGS, type SignSlug } from '../ui/signArt';

// Android App Links: a shared link (https://www.celestialatlas.app/badge?…, /horoscope?…, /tarot?…,
// /numbers?…, /ask?…) opens the installed app instead of the browser. The manifest claims those paths
// (android/app/src/main/AndroidManifest.xml, verified by /.well-known/assetlinks.json), and this
// file turns the link into the app screen it belongs to. A shared reading is the sender's; the app
// opens the same screen for its own user, with the shared sign and period for a horoscope.

const HOSTS = new Set(['www.celestialatlas.app', 'celestialatlas.app']);
const NUMBER_TYPES = ['lifePath', 'expression', 'soulUrge', 'personality', 'birthday'] as const;

export interface AppLinkTarget {
  route: Route;
  ui?: { horoSign?: number; period?: Period; numSel?: (typeof NUMBER_TYPES)[number] };
}

/** The app screen for a shared link, or null when the address is not one of the app's links. */
export function appLinkTarget(href: string): AppLinkTarget | null {
  let url: URL;
  try { url = new URL(href); } catch { return null; }
  if (url.protocol !== 'https:' || !HOSTS.has(url.hostname)) return null;
  const q = url.searchParams;
  switch (url.pathname.replace(/\/+$/, '')) {
    case '/badge':
      return { route: { tab: 'profile', sub: 'badges' } };
    case '/horoscope': {
      const sign = SIGN_SLUGS.indexOf(q.get('sign') as SignSlug);
      const period = q.get('period');
      return {
        route: { tab: 'stars', sub: 'horoscope' },
        ui: {
          ...(sign >= 0 ? { horoSign: sign } : {}),
          ...(period === 'daily' || period === 'weekly' ? { period } : {}),
        },
      };
    }
    case '/tarot':
      return { route: { tab: 'tarot' } };
    case '/ask':
      return { route: { tab: 'ask' } };
    case '/numbers': {
      const type = q.get('type');
      if (type === 'cycles' || type === 'lucky' || type === 'compat') return { route: { tab: 'numbers', sub: type } };
      const numSel = NUMBER_TYPES.find(t => t === type);
      return { route: { tab: 'numbers', sub: 'core' }, ...(numSel ? { ui: { numSel } } : {}) };
    }
    default:
      return null;
  }
}

/**
 * Calls `open` for the link that started the app (cold start) and for each link that opens it
 * while it runs. Only in the Android app; the website handles these addresses itself.
 */
export function onAppLink(open: (target: AppLinkTarget) => void): () => void {
  if (!Capacitor.isNativePlatform()) return () => undefined;
  const handle = (url: string | undefined) => {
    const target = url ? appLinkTarget(url) : null;
    if (target) open(target);
  };
  void App.getLaunchUrl().then(r => handle(r?.url), () => undefined);
  const sub = App.addListener('appUrlOpen', ({ url }) => handle(url));
  return () => void sub.then(h => h.remove());
}
