// Icons and colours for badges in the app (the same art the website's cards use).
import { BADGE_IDS, type BadgeGroupId, type BadgeId, type EventIcon, type ShieldColor } from '../state/badges';
import { EVENT_ICONS, STARTER_COLORS, eventIcon, starterIcon } from './shieldArt';

export const BADGE_ICONS = Object.fromEntries(BADGE_IDS.map(id => [id, starterIcon(id)!])) as Record<BadgeId, string>;
export const EVENT_BADGE_ICONS = Object.fromEntries(EVENT_ICONS.map(i => [i, eventIcon(i)])) as Record<EventIcon, string>;
export const GROUP_COLORS: Record<BadgeGroupId, ShieldColor> = {
  practice: 'gold', journal: 'rose', tarot: 'violet', sky: 'blue', calendar: 'teal', eastern: 'rose', explore: 'green', reading: 'gold', reflection: 'violet',
};

/** The shield colour of a starter badge (its group's colour). */
export function badgeColor(id: BadgeId): ShieldColor {
  return STARTER_COLORS[id];
}
