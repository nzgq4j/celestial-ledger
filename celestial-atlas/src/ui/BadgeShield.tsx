import { IonIcon } from '@ionic/react';
import { useId } from 'react';
import type { ShieldColor } from '../state/badges';
import css from './BadgeShield.module.css';
import { BAND_PATH as BAND, SHIELD_PATH as SHIELD, SHIELD_SHADES as SHADES } from './shieldArt';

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
