// Helpers for the Bluesky posting calendar (screens/BlueskyCalendar.tsx). Days are UTC, as the
// server plans them.
import type { BlueskyPost, PostKind } from '../platform/bluesky';
import { SIGN_GLYPHS, SIGN_SLUGS } from '../ui/signArt';
import { TAROT_CARD_NAMES, TAROT_DECK_NAMES } from '../ui/tarotNames';

export const STATUS_NAMES: Record<BlueskyPost['status'], string> = {
  planned: 'Planned', posting: 'Posting', posted: 'Posted', failed: 'Failed', missed: 'Missed', skipped: 'Skipped',
};
export const KIND_NAMES: Record<PostKind, string> = { horoscope: 'Horoscope', tarot: 'Tarot', numerology: 'Numerology' };

export const NUMBER_TYPES: Record<string, string> = {
  lifePath: 'Life Path', expression: 'Expression', soulUrge: 'Soul Urge', personality: 'Personality', birthday: 'Birthday',
};
export const CORE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
export const TAROT_DECKS = Object.keys(TAROT_DECK_NAMES.en);
export const TAROT_CARDS = Object.keys(TAROT_CARD_NAMES.en);
export const deckName = (id: string) => TAROT_DECK_NAMES.en[id] ?? id;
export const cardName = (id: string) => TAROT_CARD_NAMES.en[id] ?? id;

export const signName = (slug: string) => slug.charAt(0).toUpperCase() + slug.slice(1);
export const glyph = (slug: string) => SIGN_GLYPHS[SIGN_SLUGS.indexOf(slug as (typeof SIGN_SLUGS)[number])] ?? '•';

type PostLike = Pick<BlueskyPost, 'kind' | 'sign' | 'subject'>;
const parts = (p: PostLike) => (p.subject ?? '').split(':');

/** The calendar mark of a post: a sign's glyph, a star for tarot, the number for numerology. */
export function postGlyph(p: PostLike): string {
  if (p.kind === 'tarot') return '✦︎';
  if (p.kind === 'numerology') return parts(p)[1] ?? '#';
  return glyph(p.sign ?? '');
}

/** What a post is about, in words: "Leo", "The Fool (Traditional)", "Life Path 7". */
export function postSubject(p: PostLike): string {
  if (p.kind === 'tarot') { const [deck, card] = parts(p); return `${cardName(card)} (${deckName(deck)})`; }
  if (p.kind === 'numerology') { const [type, n] = parts(p); return `${NUMBER_TYPES[type] ?? type} ${n}`; }
  return signName(p.sign ?? '');
}

/** "2026-12" → the first and last UTC day of that month, as YYYY-MM-DD. */
export function monthRange(month: string): { from: string; to: string; days: number; firstWeekday: number } {
  const [y, m] = month.split('-').map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const firstWeekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  return { from: `${month}-01`, to: `${month}-${String(days).padStart(2, '0')}`, days, firstWeekday };
}

/** The month before or after "YYYY-MM". */
export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

export const monthName = (month: string) =>
  new Date(`${month}-01T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const dayTitle = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
