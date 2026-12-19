// Support content: topics, guides, knowledge-base articles and frequently asked questions.
// English. Every step and label here is checked against the app's code and English strings
// (src/i18n/strings.ts); screenshots are in public/help/, made by scripts/support-shots.mjs.

import type { Article, Faq, Topic, TopicId } from './types';
import { ARTICLE_LIST } from './articles';
import { FAQ_LIST } from './faqs';

/** Where support questions go; the same address as the website's support page. */
export const CONTACT_EMAIL = 'admin@crucibleinsight.com';

export const TOPICS: Topic[] = [
  { id: 'start', name: 'Getting started', blurb: 'Your account, your chart and finding your way around.' },
  { id: 'intentions', name: 'Intentions', blurb: 'Setting, connecting, reviewing and closing intentions.' },
  { id: 'today', name: 'Today', blurb: 'Your day, the card of the day, the Moon and your report.' },
  { id: 'stars', name: 'Stars', blurb: 'Horoscopes, your birth chart, transits and compatibility.' },
  { id: 'numbers', name: 'Numbers', blurb: 'Your core numbers and personal cycles.' },
  { id: 'tarot', name: 'Tarot', blurb: 'Decks, spreads and the Daily Draw.' },
  { id: 'energy', name: 'Energy Calendar', blurb: 'Day, week, month and year at a glance.' },
  { id: 'journal', name: 'Journal', blurb: 'Saving readings, reflections and notes.' },
  { id: 'charts', name: 'Saved charts', blurb: 'Charts for family and friends.' },
  { id: 'badges', name: 'Badges', blurb: 'Your Moon, Sky Tasks, badges, event codes and your year recap.' },
  { id: 'reading', name: 'Reading Room', blurb: 'Long-form articles on how readings are made.' },
  { id: 'sharing', name: 'Sharing', blurb: 'Share cards and links.' },
  { id: 'atlas', name: 'Atlas+ and billing', blurb: 'What Atlas+ includes, subscribing and managing it.' },
  { id: 'account', name: 'Account and privacy', blurb: 'Signing in, devices, data and deleting your account.' },
  { id: 'settings', name: 'Settings', blurb: 'Notifications, language, appearance and birth details.' },
];

export const ARTICLES: Article[] = ARTICLE_LIST;
export const FAQS: Faq[] = FAQ_LIST;

const BY_SLUG = new Map(ARTICLES.map(a => [a.slug, a]));
export const articleBySlug = (slug: string): Article | undefined => BY_SLUG.get(slug);
export const topicById = (id: TopicId): Topic | undefined => TOPICS.find(t => t.id === id);
