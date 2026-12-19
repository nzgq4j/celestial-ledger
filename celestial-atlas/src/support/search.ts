// Search across Support guides, articles and questions. Runs on the device over the
// bundled content: every word of the query must appear somewhere in a result (a word also
// matches the start of a longer word, so "intent" finds "intentions"), and matches in
// titles, questions and keywords rank above matches in the body.

import type { Article, Block, Faq } from './types';

const STOP = new Set([
  'a', 'an', 'and', 'are', 'can', 'do', 'does', 'for', 'how', 'i', 'in', 'is', 'it', 'me', 'my',
  'of', 'on', 'or', 'the', 'to', 'what', 'where', 'when', 'why', 'with', 'you', 'your',
]);

/** Plain text from content markup: **bold** and [label](slug) keep only their words. */
export const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

export function words(s: string): string[] {
  return plain(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter(Boolean);
}

/** The words a query searches for; stop words are dropped unless they are all there is. */
export function queryWords(q: string): string[] {
  const all = words(q);
  const kept = all.filter(w => !STOP.has(w));
  return kept.length ? kept : all;
}

function blockText(b: Block): string {
  switch (b.kind) {
    case 'p': case 'h': case 'tip': return b.text;
    case 'list': return b.items.join(' ');
    case 'steps': return b.steps.map(s => `${s.text} ${s.shot?.caption ?? ''}`).join(' ');
    case 'shot': return b.shot.caption ?? '';
    case 'go': return b.link.label;
  }
}

interface Fields { strong: string[]; mid: string[]; body: string[] }

const has = (list: string[], w: string) => list.some(x => x === w || (w.length >= 3 && x.startsWith(w)));

function score(f: Fields, q: string[]): number {
  let total = 0;
  for (const w of q) {
    const s = has(f.strong, w) ? 8 : has(f.mid, w) ? 3 : has(f.body, w) ? 1 : 0;
    if (!s) return 0;
    total += s;
  }
  return total;
}

export type Hit = { kind: 'article'; item: Article; score: number } | { kind: 'faq'; item: Faq; score: number };

const articleFields = (a: Article): Fields => ({
  strong: [...words(a.title), ...a.keywords.flatMap(words)],
  mid: words(a.summary),
  body: a.blocks.flatMap(b => words(blockText(b))),
});

const faqFields = (f: Faq): Fields => ({
  strong: [...words(f.q), ...(f.keywords ?? []).flatMap(words)],
  mid: [],
  body: words(f.a),
});

/** Results for a query, best first; an empty query finds nothing. */
export function search(query: string, articles: Article[], faqs: Faq[]): Hit[] {
  const q = queryWords(query);
  if (!q.length) return [];
  const hits: Hit[] = [];
  for (const a of articles) {
    const s = score(articleFields(a), q);
    if (s) hits.push({ kind: 'article', item: a, score: s + (a.kind === 'guide' ? 0.5 : 0) });
  }
  for (const f of faqs) {
    const s = score(faqFields(f), q);
    if (s) hits.push({ kind: 'faq', item: f, score: s });
  }
  return hits.sort((x, y) => y.score - x.score);
}
