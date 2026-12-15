import { IonIcon } from '@ionic/react';
import { useId } from 'react';
import type { ShieldColor } from '../state/badges';
import css from './BadgeShield.module.css';

/** Light, dark and band shades for each shield colour. */
const SHADES: Record<ShieldColor, [string, string, string]> = {
  gold: ['#ecd08c', '#a37a32', '#6c4b12'],
  violet: ['#b49ae6', '#52358f', '#2f1b5e'],
  teal: ['#6fcfc2', '#1f716b', '#0f4642'],
  rose: ['#eaa3ae', '#8f3649', '#5a1d2c'],
  blue: ['#8cbaf0', '#2c5896', '#163463'],
  green: ['#97d692', '#31733d', '#1a4724'],
};

const SHIELD = 'M32 3 L58 12 V35 C58 51 47 62 32 69 C17 62 6 51 6 35 V12 Z';
const BAND = 'M8.5 44 C18 49 46 49 55.5 44 C54 49 51 53.5 47 57.5 C38 60.5 26 60.5 17 57.5 C13 53.5 10 49 8.5 44 Z';

/**
 * A badge drawn as a shield, in the style of the owner's Polar Lights app:
 * coloured with a lighter rim when earned, dark and faint while locked.
 */
export function BadgeShield({ icon, color, earned, size = 64 }: { icon: string; color: ShieldColor; earned: boolean; size?: number }) {
  const id = useId().replace(/:/g, '');
  const [light, dark, band] = SHADES[color];
  return (
    <span className={`${css.shield} ${earned ? css.earned : css.locked}`} style={{ width: size, height: size * 72 / 64 }} aria-hidden="true">
      <svg viewBox="0 0 64 72" width="100%" height="100%">
        <defs>
          <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={earned ? light : 'var(--shield-locked-top)'} />
            <stop offset="1" stopColor={earned ? dark : 'var(--shield-locked-bottom)'} />
          </linearGradient>
          <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={earned ? '#fff6dc' : 'var(--shield-locked-rim)'} />
            <stop offset="1" stopColor={earned ? light : 'var(--shield-locked-rim)'} />
          </linearGradient>
        </defs>
        <path d={SHIELD} fill={`url(#f${id})`} stroke={`url(#r${id})`} strokeWidth="3" strokeLinejoin="round" />
        <path d={BAND} fill={earned ? band : 'var(--shield-locked-band)'} opacity={earned ? 0.85 : 0.7} />
      </svg>
      <IonIcon icon={icon} className={css.icon} aria-hidden="true" />
    </span>
  );
}
