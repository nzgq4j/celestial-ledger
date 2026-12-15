// Icons and colours for badges, shared by the Badges screen and the share page.
import {
  albums, aperture, contrast, create, ellipse, flag, flash, gift, heart, moon, partlySunny, planet, sparkles, star, sunny,
} from 'ionicons/icons';
import { BADGE_GROUPS, type BadgeGroupId, type BadgeId, type EventIcon, type ShieldColor } from '../state/badges';

export const BADGE_ICONS: Record<BadgeId, string> = {
  first_light: sunny,
  seven_dawns: partlySunny,
  first_entry: create,
  every_lens: aperture,
  daily_draw: albums,
  major_arcana: sparkles,
  new_moon: ellipse,
  full_moon: moon,
  solar_return: gift,
};

export const EVENT_BADGE_ICONS: Record<EventIcon, string> = {
  star, moon, sun: sunny, eclipse: contrast, comet: flash, planet, gift, heart, flag, sparkles,
};

export const GROUP_COLORS: Record<BadgeGroupId, ShieldColor> = { practice: 'gold', journal: 'rose', tarot: 'violet', sky: 'blue' };

/** The shield colour of a starter badge (its group's colour). */
export function badgeColor(id: BadgeId): ShieldColor {
  return GROUP_COLORS[BADGE_GROUPS.find(g => (g.badges as readonly BadgeId[]).includes(id))!.id];
}
