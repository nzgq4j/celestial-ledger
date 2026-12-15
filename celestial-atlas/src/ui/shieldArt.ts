import type { ShieldColor } from '../state/badges';

/** Light, dark and band shades for each shield colour (earned badges). */
export const SHIELD_SHADES: Record<ShieldColor, [string, string, string]> = {
  gold: ['#ecd08c', '#a37a32', '#6c4b12'],
  violet: ['#b49ae6', '#52358f', '#2f1b5e'],
  teal: ['#6fcfc2', '#1f716b', '#0f4642'],
  rose: ['#eaa3ae', '#8f3649', '#5a1d2c'],
  blue: ['#8cbaf0', '#2c5896', '#163463'],
  green: ['#97d692', '#31733d', '#1a4724'],
};

/** Shield outline and lower band, in a 64 × 72 box. */
export const SHIELD_PATH = 'M32 3 L58 12 V35 C58 51 47 62 32 69 C17 62 6 51 6 35 V12 Z';
export const BAND_PATH = 'M8.5 44 C18 49 46 49 55.5 44 C54 49 51 53.5 47 57.5 C38 60.5 26 60.5 17 57.5 C13 53.5 10 49 8.5 44 Z';
