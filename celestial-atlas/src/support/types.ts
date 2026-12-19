// The shape of Support content: guides (walkthroughs with screenshots), knowledge-base
// articles and frequently asked questions. The text lives in content.ts and is in English.

import type { TabId } from '../state/router';

/** Areas of the app; every guide, article and question belongs to one. */
export type TopicId =
  | 'start' | 'intentions' | 'today' | 'stars' | 'numbers' | 'tarot' | 'energy' | 'journal'
  | 'charts' | 'badges' | 'reading' | 'sharing' | 'atlas' | 'account' | 'settings';

export interface Topic {
  id: TopicId;
  name: string;
  /** One line under the topic's name. */
  blurb: string;
}

/** A screenshot from public/help/ (served at /help/<file>). */
export interface Shot {
  file: string;
  alt: string;
  caption?: string;
}

/** A place in the app a guide can send the reader to. */
export interface AppLink {
  tab: TabId;
  sub?: string;
  label: string;
}

export interface Step {
  /** What to do, with UI labels in **bold**. */
  text: string;
  shot?: Shot;
}

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'steps'; steps: Step[] }
  | { kind: 'shot'; shot: Shot }
  | { kind: 'tip'; text: string }
  | { kind: 'go'; link: AppLink };

export interface Article {
  slug: string;
  title: string;
  topic: TopicId;
  /** Guides are walkthroughs with screenshots; articles explain a feature. */
  kind: 'guide' | 'article';
  summary: string;
  /** Extra words people may search with (synonyms, older names). */
  keywords: string[];
  blocks: Block[];
  related?: string[];
  /** Shown in "Start here". */
  featured?: boolean;
}

export interface Faq {
  id: string;
  topic: TopicId;
  q: string;
  /** The answer, with **bold** labels and [text](slug) links to articles. */
  a: string;
  keywords?: string[];
}
