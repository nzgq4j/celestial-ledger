// Badge art with no dependencies, shared by the app and the website's server-rendered cards.
import { ICON_DATA, type IconName } from './badgeIconData';

/** Icon and colour keys an event badge may use (the database refuses others). */
export const EVENT_ICONS = ['star', 'moon', 'sun', 'eclipse', 'comet', 'planet', 'gift', 'heart', 'flag', 'sparkles'] as const;
export const SHIELD_COLORS = ['gold', 'violet', 'teal', 'rose', 'blue', 'green'] as const;
export type EventIcon = (typeof EVENT_ICONS)[number];
export type ShieldColor = (typeof SHIELD_COLORS)[number];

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

/** Icon of each starter badge (ionicons names). */
const STARTER_ICON_NAMES: Record<string, IconName> = {
  first_light: 'sunny', seven_dawns: 'partlySunny', first_entry: 'create', every_lens: 'aperture', daily_draw: 'albums',
  major_arcana: 'sparkles', new_moon: 'ellipse', full_moon: 'moon', solar_return: 'gift',
  march_equinox: 'flower', june_solstice: 'sunny', september_equinox: 'leaf', december_solstice: 'snow', wheel_of_year: 'sync',
  eclipse_witness: 'contrast', mercury_station: 'repeat', twelve_seasons: 'calendar', lunar_new_year: 'flame', twelve_animals: 'paw',
  four_suits: 'grid', whole_deck: 'layers', chart_explorer: 'telescope', core_numbers: 'keypad', personal_cycles: 'infinite',
  first_article: 'book', student_of_sky: 'library', second_look: 'eye', year_in_atlas: 'hourglass', turning_wheel: 'planet',
};
const EVENT_ICON_NAMES: Record<EventIcon, IconName> = {
  star: 'star', moon: 'moon', sun: 'sunny', eclipse: 'contrast', comet: 'flash', planet: 'planet', gift: 'gift', heart: 'heart', flag: 'flag', sparkles: 'sparkles',
};
/**
 * Shield colour of each badge: its group's colour (Practice gold, Journal rose, Tarot violet, Sky blue,
 * the Sky's Calendar teal, Eastern Tradition rose, Your Chart and Numbers green, Reading Room gold, Reflection violet).
 */
export const STARTER_COLORS: Record<string, ShieldColor> = {
  first_light: 'gold', seven_dawns: 'gold', first_entry: 'rose', every_lens: 'rose', daily_draw: 'violet',
  major_arcana: 'violet', four_suits: 'violet', whole_deck: 'violet', new_moon: 'blue', full_moon: 'blue', solar_return: 'blue',
  march_equinox: 'teal', june_solstice: 'teal', september_equinox: 'teal', december_solstice: 'teal', wheel_of_year: 'teal',
  eclipse_witness: 'teal', mercury_station: 'teal', twelve_seasons: 'teal', lunar_new_year: 'rose', twelve_animals: 'rose',
  chart_explorer: 'green', core_numbers: 'green', personal_cycles: 'green', first_article: 'gold', student_of_sky: 'gold',
  second_look: 'violet', year_in_atlas: 'violet', turning_wheel: 'gold',
};

/** The icon (an ionicons data URL) of a starter badge, or undefined for an unknown id. */
export function starterIcon(id: string): string | undefined {
  const name = STARTER_ICON_NAMES[id];
  return name ? ICON_DATA[name] : undefined;
}
export function eventIcon(icon: EventIcon): string {
  return ICON_DATA[EVENT_ICON_NAMES[icon]];
}
/** File name (without .png) of the drawn medal for an icon and colour, in share-art/badges. Undefined for an unknown icon. */
export function medalName(icon: string, color: ShieldColor): string | undefined {
  const name = Object.entries(ICON_DATA).find(([, data]) => data === icon)?.[0];
  return name && `${name}-${color}`;
}
