import { describe, expect, it } from 'vitest';
import { matches, tagSlug, type ArticleCard } from './catalog';
import { readingMinutes, renderMarkdown } from './markdown';

const published: Record<string, string> = { 'CA-006': '/reading-room/birth-chart-mathematics' };
const opts = { resolve: (id: string) => published[id] ?? null, imageBase: '/reading-room/images/x/' };

describe('Reading Room Markdown', () => {
  it('renders headings with ids and a contents list, paragraphs, emphasis and code', () => {
    const r = renderMarkdown('## The birth chart\n\nA **natal chart** is *calculated*, with `UTC` times.\n\n### Houses', opts);
    expect(r.html).toContain('<h2 id="the-birth-chart">The birth chart</h2>');
    expect(r.html).toContain('<p>A <strong>natal chart</strong> is <em>calculated</em>, with <code>UTC</code> times.</p>');
    expect(r.html).toContain('<h3 id="houses">Houses</h3>');
    expect(r.toc).toEqual([{ id: 'the-birth-chart', text: 'The birth chart' }]);
    expect(r.words).toBe(12);
  });

  it('renders _underscore_ italics but leaves underscores inside words alone', () => {
    const r = renderMarkdown('Ptolemy, _Tetrabiblos_ I.2; see _Experientia_, 44(4). Keep snake_case_name as is.', opts);
    expect(r.html).toContain('<p>Ptolemy, <em>Tetrabiblos</em> I.2; see <em>Experientia</em>, 44(4). Keep snake_case_name as is.</p>');
  });

  it('escapes raw HTML and refuses unsafe link targets', () => {
    const r = renderMarkdown('<script>alert(1)</script> [click](javascript:alert(1)) [ok](https://example.com/a) [mail](mailto:a@b.c)', opts);
    expect(r.html).not.toContain('<script>');
    expect(r.html).toContain('&lt;script&gt;');
    expect(r.html).not.toContain('javascript:');
    expect(r.html).toContain('click');
    expect(r.html).toContain('<a href="https://example.com/a" rel="noopener noreferrer" target="_blank">ok</a>');
    expect(r.html).toContain('<a href="mailto:a@b.c">mail</a>');
  });

  it('links published articles by ID and reports the ones not yet published', () => {
    const r = renderMarkdown('See [the mathematics](CA-006#time-zones) and [synthesis](CA-002).', opts);
    expect(r.html).toContain('<a href="/reading-room/birth-chart-mathematics#time-zones" data-article="CA-006">the mathematics</a>');
    expect(r.html).toContain('and synthesis.');
    expect(r.links.sort()).toEqual(['CA-002', 'CA-006']);
    expect(r.unresolved).toEqual(['CA-002']);
  });

  it('renders lists, quotations, tables and figures', () => {
    const r = renderMarkdown(
      '- one\n- two\n\n1. first\n2. second\n\n> A pull quote.\n\n| Term | Meaning |\n|---|:---:|\n| Orb | Allowed deviation |\n\n![A chart wheel](chart.webp "An *illustrative* wheel")',
      opts,
    );
    expect(r.html).toContain('<ul><li>one</li><li>two</li></ul>');
    expect(r.html).toContain('<ol><li>first</li><li>second</li></ol>');
    expect(r.html).toContain('<blockquote><p>A pull quote.</p></blockquote>');
    expect(r.html).toContain('<th scope="col">Term</th><th style="text-align:center" scope="col">Meaning</th>');
    expect(r.html).toContain('<td>Orb</td>');
    expect(r.html).toContain('<figure><img src="/reading-room/images/x/chart.webp" alt="A chart wheel" loading="lazy" /><figcaption>An <em>illustrative</em> wheel</figcaption></figure>');
  });

  it('refuses image paths outside the article folder', () => {
    expect(renderMarkdown('![x](../../secret.png)', opts).html).toBe('');
    expect(renderMarkdown('![x](javascript:alert(1))', opts).html).toBe('');
    expect(renderMarkdown('![x](//evil.example/x.png)', opts).html).toBe('');
    expect(renderMarkdown('[x](//evil.example/)', opts).html).toBe('<p>x</p>');
  });

  it('gives repeated headings distinct ids', () => {
    const r = renderMarkdown('## Notes\n\n## Notes', opts);
    expect(r.toc.map(t => t.id)).toEqual(['notes', 'notes-2']);
  });

  it('reads at about 230 words a minute', () => {
    expect(readingMinutes(10)).toBe(1);
    expect(readingMinutes(2760)).toBe(12);
  });
});

describe('Reading Room search and tags', () => {
  const card: ArticleCard = {
    id: 'CA-007', slug: 'birth-time', title: 'Why Your Birth Time Matters', subtitle: 'Houses and angles', excerpt: 'An uncertain time changes the chart.',
    pillar: 2, tags: ['Birth Charts', 'Ascendant'], datePublished: '2027-01-05', dateModified: null, minutes: 7, image: null,
  };
  it('matches every word across title, excerpt, tags and category', () => {
    expect(matches(card, 'birth ascendant')).toBe(true);
    expect(matches(card, 'computational')).toBe(true);
    expect(matches(card, 'tarot')).toBe(false);
    expect(matches(card, '  ')).toBe(true);
  });
  it('makes tag addresses', () => {
    expect(tagSlug('Birth Charts')).toBe('birth-charts');
    expect(tagSlug('Self-Réflexion & AI')).toBe('self-reflexion-ai');
  });
});
