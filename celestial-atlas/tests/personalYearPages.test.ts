import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { allPersonalYearPages, campaignHomeBlock, contentDirFor, faqOf, personalYearPages, readContent, type PersonalYearPage } from '../personal-year-pages';
import { CAMPAIGN_2027, CAMPAIGNS, PERSONAL_YEAR_NUMBERS, type PersonalYearCampaign } from '../src/campaigns/personalYear';

const page = (title: string, description: string, body: string, head = '') =>
  `<html><head><title>${title}</title><meta name="description" content="${description}">${head}</head><body>${body}</body></html>`;

const build = (campaign: PersonalYearCampaign = CAMPAIGN_2027) => personalYearPages(page, '/assets/pycalc-test.js', { campaign });
const noNumbers = { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false, 9: false } as const;
/** The 2027 campaign with every page still a draft, as it was before publication. */
const drafts: PersonalYearCampaign = {
  ...CAMPAIGN_2027, numberPages: false,
  published: { hub: false, calculator: false, landing: false, monthly: false, reflection: false, numbers: { ...noNumbers } },
};
const pages = build(drafts);
const byPath = (list: PersonalYearPage[], p: string) => list.find((x) => x.path === p)!;
const ldOf = (html: string) => {
  const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  return JSON.parse(m![1]) as { '@graph': Record<string, unknown>[] };
};
const types = (html: string) => ldOf(html)['@graph'].map((n) => n['@type']);
const dir = contentDirFor(2027);

/** The 2027 campaign with every page published on one date. */
const allPublished: PersonalYearCampaign = {
  ...CAMPAIGN_2027,
  published: {
    hub: '2026-12-26', calculator: '2026-12-26', landing: '2026-12-26', monthly: '2026-12-26', reflection: '2026-12-26',
    numbers: Object.fromEntries(PERSONAL_YEAR_NUMBERS.map((n) => [n, '2026-12-26'])) as PersonalYearCampaign['published']['numbers'],
  },
};

describe('Personal Year campaign pages', () => {
  it('writes fourteen pages at their addresses', () => {
    expect(pages.map((p) => p.path)).toEqual([
      '/numerology', '/numerology/2027',
      ...PERSONAL_YEAR_NUMBERS.map((n) => `/numerology/2027/personal-year-${n}`),
      '/numerology/2027/monthly-guide', '/numerology/2027/reflection', '/personal-year-calculator',
    ]);
    expect(new Set(pages.map((p) => p.file)).size).toBe(14);
  });

  it('gives every page a unique title and description within search limits', () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
    for (const p of pages) {
      expect(p.title.length, p.path).toBeLessThanOrEqual(70);
      expect(p.description.length, p.path).toBeGreaterThanOrEqual(110);
      expect(p.description.length, p.path).toBeLessThanOrEqual(165);
    }
  });

  it('builds drafts with noindex, a draft notice and no dates', () => {
    for (const p of pages) {
      expect(p.published).toBe(false);
      expect(p.lastModified).toBeNull();
      expect(p.html, p.path).toContain('<meta name="robots" content="noindex, nofollow" />');
      expect(p.html).toContain('class="py-draft"');
      expect(JSON.stringify(ldOf(p.html))).not.toContain('datePublished');
    }
  });

  it('indexes, dates and stops marking a page once it is published', () => {
    for (const p of build(allPublished)) {
      expect(p.html, p.path).not.toContain('noindex');
      expect(p.html).not.toContain('class="py-draft"');
      expect(p.lastModified).toBe('2026-12-26');
      const page = ldOf(p.html)['@graph'].find((n) => n['@type'] === 'WebPage')!;
      expect(page.datePublished).toBe('2026-12-26');
    }
  });

  it('uses one absolute canonical address without query parameters', () => {
    for (const p of pages) {
      const canon = [...p.html.matchAll(/<link rel="canonical" href="([^"]+)" \/>/g)].map((m) => m[1]);
      expect(canon).toEqual([`https://www.celestialatlas.app${p.path}`]);
    }
  });

  it('has one h1, breadcrumbs and valid structured data that matches the page', () => {
    for (const p of pages) {
      expect(p.html.match(/<h1>/g), p.path).toHaveLength(1);
      expect(p.html).toContain('<nav class="py-crumbs" aria-label="Breadcrumb">');
      const graph = ldOf(p.html)['@graph'];
      expect(types(p.html)).toEqual(expect.arrayContaining(['Organization', 'WebPage', 'BreadcrumbList']));
      const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList')!.itemListElement as { item: string }[];
      expect(crumbs[crumbs.length - 1].item).toBe(`https://www.celestialatlas.app${p.path}`);
      // FAQ structured data only when the questions are on the page, each one visible.
      const faq = graph.find((n) => n['@type'] === 'FAQPage') as { mainEntity: { name: string }[] } | undefined;
      if (faq) for (const q of faq.mainEntity) expect(p.html).toContain(q.name.replace(/&/g, '&amp;').replace(/'/g, '&#39;'));
      // No ratings, reviews, prices or people the page does not show.
      expect(JSON.stringify(graph)).not.toMatch(/"(aggregateRating|review|price|Person)"/);
    }
    expect(types(byPath(pages, '/numerology/2027/personal-year-7').html)).toEqual(expect.arrayContaining(['Article', 'FAQPage', 'WebApplication']));
  });

  it('shares each number page with its own card and the others with the general card', () => {
    for (const n of PERSONAL_YEAR_NUMBERS)
      expect(byPath(pages, `/numerology/2027/personal-year-${n}`).html).toContain(`/api/og/personal-year?year=2027&amp;n=${n}&amp;format=landscape`);
    expect(byPath(pages, '/numerology/2027').html).toContain('/api/og/personal-year?year=2027&amp;format=landscape');
  });

  it('puts the live parts in place: calculator, months, cycle, table, worksheet', () => {
    for (const p of pages) expect((p.html.match(/data-py-calculator/g) ?? []).length, p.path).toBeLessThanOrEqual(1);
    const seven = byPath(pages, '/numerology/2027/personal-year-7').html;
    expect(seven).toContain('data-py-calculator');
    expect(seven).toMatch(/January 2027<\/span><span class="py-month-num" aria-label="Personal Month 8">8</);
    expect(seven).toContain('rel="prev">‹ Personal Year 6');
    expect(seven).toContain('rel="next">Personal Year 8');
    expect(byPath(pages, '/numerology/2027/monthly-guide').html).toContain('<th scope="row"><a href="/numerology/2027/personal-year-9">Personal Year 9</a></th><td>1</td>');
    expect(byPath(pages, '/numerology/2027/reflection').html).toContain('data-py-print');
    expect(byPath(pages, '/numerology/2027').html.match(/class="py-year-num"/g)).toHaveLength(9);
  });

  it('links only to pages that exist, and a published page only to published ones', () => {
    const known = new Set([...pages.map((p) => p.path), '/', '/m/today', '/m/numbers', '/reading-room', '/support', '/intentions', '/privacy', '/terms']);
    for (const p of pages)
      for (const [, href] of p.html.matchAll(/<a href="(\/[^"#?]*)/g)) expect(known.has(href), `${p.path} links to ${href}`).toBe(true);
    // Publish only the landing page: it keeps its links to the hub-free parts that are published, and none to drafts.
    const one = build({ ...drafts, published: { ...drafts.published, landing: '2026-12-26' } });
    const landing = byPath(one, '/numerology/2027').html;
    expect(landing).not.toMatch(/<a href="\/numerology\/2027\/personal-year-\d"/);
    expect(landing).not.toContain('<a href="/numerology/2027/monthly-guide"');
    expect(landing).toContain('Personal Year 7: Reflection and Discovery');
    // A draft still links to everything, for review.
    expect(byPath(pages, '/numerology/2027').html).toContain('<a href="/numerology/2027/personal-year-7"');
  });

  it('asks only for birth month and day, and holds no personal data', () => {
    for (const p of pages) {
      expect(p.html).not.toMatch(/name="(name|email|birthyear|birth-year|time)"/);
      expect(p.html).not.toMatch(/localStorage|sessionStorage|document\.cookie/);
    }
    const calc = byPath(pages, '/personal-year-calculator').html;
    expect(calc).toMatch(/<select id="py-year"[^>]*><option value="2026">2026<\/option><option value="2027" selected>/);
    expect(calc).toContain('<script type="module" src="/assets/pycalc-test.js"></script>');
  });
});

describe('Personal Year page texts', () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'WRITING-BRIEF.md' && f !== 'review.md');
  const texts = files.map((f) => ({ f, ...readContent(path.join(dir, f)) }));

  it('follows the writing rules', () => {
    for (const { f, meta, body } of texts) {
      const all = `${meta.title}\n${meta.description}\n${meta.heading}\n${meta.lead}\n${body}`;
      expect(all, f).not.toMatch(/[\u2014\u2013]/);
      expect(all, f).not.toMatch(/\byou will\b|\bdestin(y|ed)\b|\bfated?\b|\bguarantee|the universe (is|wants)|paradox/i);
      expect(all, f).not.toMatch(/\b(delve|tapestry|realm|unlock|harness|embark)\b/i);
      expect(['drafted', 'approved', 'published'], f).toContain(meta.status);
    }
  });

  it('gives each number page the brief\'s sections, a few questions and a substantial text', () => {
    for (const n of PERSONAL_YEAR_NUMBERS) {
      const t = texts.find((x) => x.f === `personal-year-${n}.md`)!;
      expect(t.meta.heading).toMatch(new RegExp(`^Personal Year ${n} in 2027: `));
      expect(t.body.match(/^## /gm)!.length, t.f).toBeGreaterThanOrEqual(13);
      expect(faqOf(t.body).length, t.f).toBeGreaterThanOrEqual(3);
      const words = t.body.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
      expect(words, t.f).toBeGreaterThanOrEqual(1200);
      expect(words, t.f).toBeLessThanOrEqual(2100);
    }
  });

  it('keeps the number pages distinct from one another', () => {
    const sentences = new Map<string, string>();
    for (const n of PERSONAL_YEAR_NUMBERS) {
      const body = texts.find((x) => x.f === `personal-year-${n}.md`)!.body;
      for (const s of body.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter((x) => x.split(' ').length >= 12)) {
        const other = sentences.get(s);
        expect(other, `"${s}" appears in personal-year-${n}.md and ${other}`).toBeUndefined();
        sentences.set(s, `personal-year-${n}.md`);
      }
    }
  });

  it('allows no {Unverified} mark on a published page', () => {
    for (const p of pages.filter((x) => x.published)) expect(p.html, p.path).not.toContain('{Unverified}');
  });
});

describe('home page campaign block', () => {
  const published = { ...CAMPAIGN_2027, published: { ...CAMPAIGN_2027.published, landing: '2026-12-28' } };
  it('stays off until the landing page is published', () => {
    expect(campaignHomeBlock(drafts, new Date('2027-01-05T12:00:00Z'))).toBe('');
  });
  it('shows during the promotion days only, linking to the landing page', () => {
    expect(campaignHomeBlock(published, new Date('2026-12-25T12:00:00Z'))).toBe('');
    expect(campaignHomeBlock(published, new Date('2027-04-01T12:00:00Z'))).toBe('');
    const html = campaignHomeBlock(published, new Date('2027-01-05T12:00:00Z'));
    expect(html).toContain('href="/numerology/2027"');
    expect(html).toContain('Discover your 2027 Personal Year');
    expect(html).not.toMatch(/\u2014|will (?:bring|happen)|destin/i);
  });
});

describe('The live 2027 configuration', () => {
  it('publishes all fourteen pages, indexed and dated, with share links to the number pages', () => {
    const live = build(CAMPAIGN_2027);
    expect(live).toHaveLength(14);
    for (const p of live) {
      expect(p.published, p.path).toBe('2026-12-24');
      expect(p.html, p.path).not.toContain('noindex');
      expect(p.html, p.path).not.toContain('class="py-draft"');
      expect(p.html, p.path).not.toContain('{Unverified}');
    }
    expect(CAMPAIGN_2027.numberPages).toBe(true);
    // Every page's own text is marked published too.
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !/^(WRITING-BRIEF|review)\.md$/.test(f)))
      expect(readContent(path.join(dir, f)).meta.status, f).toBe('published');
  });
});

describe('Every year\'s pages (rollover)', () => {
  const script = '/assets/pycalc-test.js';
  /** A hypothetical 2028 campaign; its pages are built from the 2027 texts, which is enough to check structure. */
  const c2028: PersonalYearCampaign = {
    ...CAMPAIGN_2027, year: 2028, universalYear: 3, campaignTag: 'personal_year_2028',
    published: { ...CAMPAIGN_2027.published, hub: false, calculator: false },
    promotion: { start: '2027-12-26', end: '2028-03-31', featured: true }, previous: 2027, next: 2029,
  };
  const from2027Texts = () => dir;
  const yearPaths = (y: number) => [
    `/numerology/${y}`, ...PERSONAL_YEAR_NUMBERS.map((n) => `/numerology/${y}/personal-year-${n}`), `/numerology/${y}/monthly-guide`, `/numerology/${y}/reflection`,
  ];

  it('writes the same fourteen pages as before while there is one campaign', () => {
    expect(CAMPAIGNS).toHaveLength(1);
    const all = allPersonalYearPages(page, script);
    const single = build(CAMPAIGN_2027);
    expect(all.map((p) => p.path)).toEqual(single.map((p) => p.path));
    expect(all.map((p) => p.html)).toEqual(single.map((p) => p.html));
  });

  it('keeps the earlier year online when a new year becomes current', () => {
    const all = allPersonalYearPages(page, script, { campaigns: [c2028, allPublished], contentDirFor: from2027Texts });
    const paths = all.map((p) => p.path);
    for (const p of [...yearPaths(2028), ...yearPaths(2027)]) expect(paths, p).toContain(p);
    expect(paths.filter((p) => p === '/numerology')).toHaveLength(1);
    expect(paths.filter((p) => p === '/personal-year-calculator')).toHaveLength(1);
    expect(all).toHaveLength(26);
    expect(new Set(all.map((p) => p.file)).size).toBe(26);
    // The 2027 pages keep their publication dates and canonical addresses.
    const py7 = byPath(all, '/numerology/2027/personal-year-7');
    expect(py7.published).toBe('2026-12-26');
    expect(py7.html).toContain('<link rel="canonical" href="https://www.celestialatlas.app/numerology/2027/personal-year-7"');
    expect(py7.html).not.toContain('noindex');
  });

  it('takes the hub and calculator state from the current campaign', () => {
    const all = allPersonalYearPages(page, script, { campaigns: [c2028, allPublished], contentDirFor: from2027Texts });
    // 2027 published them, but 2028 (current) has not, so they are drafts.
    for (const p of ['/numerology', '/personal-year-calculator']) {
      const x = byPath(all, p);
      expect(x.published, p).toBe(false);
      expect(x.html, p).toContain('noindex');
    }
    // A published 2027 page then shows the hub in its breadcrumb as text, not as a link to a draft.
    expect(byPath(all, '/numerology/2027/personal-year-7').html).not.toContain('href="/numerology"');
    const live = allPersonalYearPages(page, script, {
      campaigns: [{ ...c2028, published: { ...c2028.published, hub: '2027-12-26', calculator: '2027-12-26' } }, allPublished],
      contentDirFor: from2027Texts,
    });
    expect(byPath(live, '/personal-year-calculator').published).toBe('2027-12-26');
    expect(byPath(live, '/numerology').published).toBe('2027-12-26');
    expect(byPath(live, '/numerology/2027/personal-year-7').html).toContain('href="/numerology"');
  });

  it('refuses two campaigns for the same year', () => {
    expect(() => allPersonalYearPages(page, script, { campaigns: [CAMPAIGN_2027, allPublished] })).toThrow(/share a year/);
  });
});
