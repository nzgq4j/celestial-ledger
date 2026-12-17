// The Reading Room: Celestial Atlas's free long-form articles, on the website at /reading-room and
// in the app under More › Reading Room. Articles are written in the repository
// (editorial/articles/<package>/), built into static pages and JSON by prerender.ts, and follow
// docs/editorial/ (the writing guide and the editorial roadmap). This file holds what the website
// build and the app share: the categories and the shapes of the published data.

/** The roadmap's ten editorial pillars, used as the Reading Room's categories. */
export const PILLARS = [
  { id: 1, slug: 'methodology', name: 'Methodology and interpretive literacy' },
  { id: 2, slug: 'astronomy', name: 'Astronomical and computational foundations' },
  { id: 3, slug: 'natal-chart', name: 'Reading the natal chart' },
  { id: 4, slug: 'numerology', name: 'Numerology and numerical symbolism' },
  { id: 5, slug: 'cycles', name: 'Time, cycles and change' },
  { id: 6, slug: 'integration', name: 'Integrating astrology and numerology' },
  { id: 7, slug: 'history', name: 'History, philosophy and cultural traditions' },
  { id: 8, slug: 'reflection', name: 'Personal reflection and lived experience' },
  { id: 9, slug: 'technology', name: 'Technology, AI and the modern reading experience' },
  { id: 10, slug: 'advanced', name: 'Advanced chart literacy and interpretive techniques' },
] as const;
export type Pillar = (typeof PILLARS)[number];
export const pillarById = (id: number): Pillar | undefined => PILLARS.find(p => p.id === id);

/** Where the Reading Room is on the website. */
export const READING_ROOM_PATH = '/reading-room';
/** The published list the app reads. */
export const READING_ROOM_INDEX = `${READING_ROOM_PATH}/articles.json`;
export const articlePath = (slug: string) => `${READING_ROOM_PATH}/${slug}`;
export const articleJsonPath = (slug: string) => `${READING_ROOM_PATH}/${slug}.json`;

/** An article as listed in the index (the website's index page and the app's Reading Room). */
export interface ArticleCard {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  pillar: number;
  tags: string[];
  datePublished: string;
  dateModified: string | null;
  minutes: number;
  image: { src: string; alt: string } | null;
}

export interface ReadingIndex {
  articles: ArticleCard[];
}

/** One article as the app shows it: the card, the rendered body and what it links to. */
export interface ArticleView extends ArticleCard {
  html: string;
  toc: { id: string; text: string }[];
  related: ArticleCard[];
  image: { src: string; alt: string; caption: string | null; credit: string | null } | null;
  /** `title` and `affiliation` follow the name in the byline: "David Daniel - Lead Researcher at Celestial Atlas". */
  author: { name: string; url: string | null; title?: string | null; affiliation?: string | null } | null;
  cta: string | null;
  mediumUrl: string | null;
}

/** A tag's address part: lowercase words joined by hyphens. */
export const tagSlug = (tag: string) =>
  tag.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Whether an article matches a search: every word appears in its title, subtitle, excerpt, tags or category. */
export function matches(a: ArticleCard, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [a.title, a.subtitle, a.excerpt, a.tags.join(' '), pillarById(a.pillar)?.name ?? '', a.id].join(' ').toLowerCase();
  return words.every(w => hay.includes(w));
}

/** The part of a byline after the name: "Lead Researcher at Celestial Atlas", or either part alone. */
export function authorRole(author: { title?: string | null; affiliation?: string | null }): string {
  const { title, affiliation } = author;
  return title && affiliation ? `${title} at ${affiliation}` : title || affiliation || '';
}
