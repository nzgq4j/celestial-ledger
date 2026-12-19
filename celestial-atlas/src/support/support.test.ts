import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePath, pathFor } from '../state/router';
import { ARTICLES, FAQS, TOPICS, articleBySlug } from './content';
import { plain, queryWords, search } from './search';
import type { Article, Block, Faq } from './types';

const HELP_DIR = path.resolve(__dirname, '../../public/help');

const texts = (b: Block): string[] => {
  switch (b.kind) {
    case 'p': case 'h': case 'tip': return [b.text];
    case 'list': return b.items;
    case 'steps': return b.steps.flatMap(s => [s.text, s.shot?.caption ?? '', s.shot?.alt ?? '']);
    case 'shot': return [b.shot.caption ?? '', b.shot.alt];
    case 'go': return [b.link.label];
  }
};
const allText = (a: Article) => [a.title, a.summary, ...a.blocks.flatMap(texts)];
const shots = (a: Article) => a.blocks.flatMap(b => b.kind === 'shot' ? [b.shot] : b.kind === 'steps' ? b.steps.flatMap(s => s.shot ? [s.shot] : []) : []);
const links = (s: string) => [...s.matchAll(/\]\(([^)]+)\)/g)].map(m => m[1]);

describe('search', () => {
  const a: Article = {
    slug: 'set-an-intention', title: 'Set an intention', topic: 'intentions', kind: 'guide', summary: 'Choose themes and a period.',
    keywords: ['goal'], blocks: [{ kind: 'p', text: 'Open **Today** and choose **Set an intention**.' }],
  };
  const b: Article = { ...a, slug: 'tarot-decks', title: 'Tarot decks', topic: 'tarot', kind: 'article', summary: 'Five decks.', keywords: [], blocks: [] };
  const f: Faq = { id: 'cancel', topic: 'atlas', q: 'How do I cancel Atlas+?', a: 'Choose **Manage**.' };

  it('needs every query word and matches word starts', () => {
    expect(search('intent', [a, b], [f]).map(h => h.kind === 'article' && h.item.slug)).toEqual(['set-an-intention']);
    expect(search('intention tarot', [a, b], [f])).toEqual([]);
    expect(search('goal', [a, b], [f])).toHaveLength(1);
  });
  it('ranks titles above body text and finds questions', () => {
    const hits = search('today', [a], []);
    expect(hits[0].score).toBeLessThan(search('set', [a], [])[0].score);
    expect(search('cancel', [a, b], [f])[0].kind).toBe('faq');
  });
  it('drops stop words, ignores markup and accents, and finds nothing for an empty query', () => {
    expect(queryWords('How do I cancel?')).toEqual(['cancel']);
    expect(plain('Open **Today** and [read](x)')).toBe('Open Today and read');
    expect(search('Tárot', [b], [])).toHaveLength(1);
    expect(search('   ', [a, b], [f])).toEqual([]);
  });
});

describe('support content', () => {
  it('has unique slugs and ids, known topics and resolvable links', () => {
    const slugs = ARTICLES.map(a => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(FAQS.map(f => f.id)).size).toBe(FAQS.length);
    const topics = new Set(TOPICS.map(t => t.id));
    for (const a of ARTICLES) {
      expect(a.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(topics.has(a.topic), a.slug).toBe(true);
      for (const r of a.related ?? []) expect(articleBySlug(r), `${a.slug} → ${r}`).toBeDefined();
    }
    for (const f of FAQS) expect(topics.has(f.topic), f.id).toBe(true);
    const all = [...ARTICLES.flatMap(allText), ...FAQS.flatMap(f => [f.q, f.a])];
    for (const target of all.flatMap(links)) {
      if (target.startsWith('app:')) expect(pathFor(parsePath(`/${target.slice(4)}`)), target).toBe(`/m/${target.slice(4)}`);
      else expect(articleBySlug(target), target).toBeDefined();
    }
  });
  it('points every screenshot at a file in public/help with alt text', () => {
    for (const a of ARTICLES) for (const s of shots(a)) {
      expect(s.alt.trim(), `${a.slug}: ${s.file}`).not.toBe('');
      expect(fs.existsSync(path.join(HELP_DIR, s.file)), `${a.slug}: ${s.file}`).toBe(true);
    }
  });
  it('uses no dashes as punctuation and no banned words', () => {
    const all = [...ARTICLES.flatMap(allText), ...FAQS.flatMap(f => [f.q, f.a]), ...TOPICS.flatMap(t => [t.name, t.blurb])];
    for (const t of all) {
      expect(t, t).not.toMatch(/[—–]/);
      expect(t, t).not.toMatch(/parad(o|ó)(x|j)/i);
    }
  });
});
