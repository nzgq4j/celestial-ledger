import { Capacitor } from '@capacitor/core';
import { useEffect, useState } from 'react';

/** The narrowest browser window that gets the desktop dashboard. */
export const DESKTOP_MIN_WIDTH = 1200;
const QUERY = `(min-width: ${DESKTOP_MIN_WIDTH}px)`;

/**
 * Whether the desktop dashboard applies: a web browser (never the installed app), a window at least
 * DESKTOP_MIN_WIDTH wide, and a signed-in member with a birth profile. Everyone else keeps the phone layout.
 */
export function desktopEligible(o: { native: boolean; wide: boolean; signedIn: boolean; hasProfile: boolean }): boolean {
  return !o.native && o.wide && o.signedIn && o.hasProfile;
}

/** True while the browser window is wide enough for the desktop dashboard; follows window resizes. */
export function useWideWindow(): boolean {
  const supported = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !Capacitor.isNativePlatform();
  const [wide, setWide] = useState(() => supported && window.matchMedia(QUERY).matches);
  useEffect(() => {
    if (!supported) return;
    const mq = window.matchMedia(QUERY);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [supported]);
  return wide;
}
