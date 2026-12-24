// Card and result content for each Personal Year: a short title, three theme words and one
// reflective line. English first; the public campaign pages are English until translations are
// approved. The longer interpretation is the app's own Personal Year text (engine/atlas.ts
// PERSONAL_YEAR and the content packs), so the app and the campaign say the same thing.
// Symbolic themes for reflection, not forecasts.
import type { PersonalYearNumber } from './personalYear.ts';

export interface PersonalYearCard {
  title: string;
  themes: readonly [string, string, string];
  statement: string;
  /** What the card's linework shows, for its alternative text. */
  motif: string;
}

export const PERSONAL_YEAR_CARDS: Record<PersonalYearNumber, PersonalYearCard> = {
  1: { title: 'New Beginnings', themes: ['Initiative', 'Independence', 'Direction'], statement: 'A year to begin in your own direction.', motif: 'a single radiant star rising over a horizon line' },
  2: { title: 'Connection & Patience', themes: ['Cooperation', 'Patience', 'Sensitivity'], statement: 'A year to let things grow together.', motif: 'two intersecting circles, like two orbits meeting' },
  3: { title: 'Expression & Joy', themes: ['Creativity', 'Communication', 'Enjoyment'], statement: 'A year to share what you make.', motif: 'three stars joined in a small constellation' },
  4: { title: 'Steady Foundations', themes: ['Structure', 'Discipline', 'Stability'], statement: 'A year to build what will hold.', motif: 'a square foundation inside a circle' },
  5: { title: 'Change & Discovery', themes: ['Exploration', 'Adaptability', 'Freedom'], statement: 'A year to meet the unfamiliar with curiosity.', motif: 'crossing orbital paths around a small star' },
  6: { title: 'Care & Responsibility', themes: ['Relationships', 'Home', 'Care'], statement: 'A year to tend what matters to you.', motif: 'six circles arranged in a ring around a center' },
  7: { title: 'Reflection & Discovery', themes: ['Introspection', 'Learning', 'Understanding'], statement: 'A year to make room for deeper questions.', motif: 'a crescent moon beside a small constellation' },
  8: { title: 'Achievement & Resources', themes: ['Leadership', 'Resources', 'Accountability'], statement: 'A year to consider what you are building, and why.', motif: 'two interconnected orbital loops' },
  9: { title: 'Completion & Release', themes: ['Release', 'Integration', 'Renewal'], statement: 'A year to close one cycle with care.', motif: 'a completed circle of nine points' },
};

/** Text for sharing a Personal Year, per the brief: general, short and conversation-oriented. */
export function shareTexts(year: number, n: PersonalYearNumber): { general: string; short: string; conversation: string } {
  const c = PERSONAL_YEAR_CARDS[n];
  const themes = `${c.themes[0].toLowerCase()}, ${c.themes[1].toLowerCase()} and ${c.themes[2].toLowerCase()}`;
  return {
    general: `My ${year} Personal Year is ${n}, a year associated with ${themes}. What is yours?`,
    short: `I'm entering a Personal Year ${n} in ${year}. Discover yours with Celestial Atlas.`,
    conversation: `Every year has a different theme in numerology. Mine is ${c.title.replace('&', 'and').toLowerCase()}. What does ${year} represent for you?`,
  };
}

/** Alternative text for a share card. */
export const cardAlt = (year: number, n: PersonalYearNumber) => {
  const c = PERSONAL_YEAR_CARDS[n];
  return `Celestial Atlas card: my ${year} Personal Year is ${n}, ${c.title.replace('&', 'and')}. Themes: ${c.themes.join(', ')}. "${c.statement}" Gold linework of ${c.motif} on a midnight background.`;
};
