import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { articleHtml, readingRoomHtml, writeReadingRoom } from '../prerender';
import { buildReadingRoom, cardOf, readPackages, type ArticlePackage } from '../reading-room';

// Test packages only. They are not articles and are never written to editorial/articles.
const meta = (id: string, slug: string, extra = '', status = 'published') => `id: ${id}
pillar: "Astronomical and computational foundations"
status: ${status}
title: "Test article ${id}"
subtitle: "A test subtitle."
slug: "${slug}"
author:
  name: "Test Author"
  url: null
seo:
  title: "Test SEO title ${id}"
  description: "Test description."
  canonical_url: null
excerpt: "Test excerpt."
topics:
  - Birth Charts
  - Ephemeris
publication:
  date_published: "2027-01-0${id.slice(-1)}"
  date_modified: null
  medium_url: null
engagement:
  primary_cta: "Test call to action."
  related_article_ids:
    - CA-002
    - CA-003
${extra}`;

const pkg = (id: string, slug: string, article: string, extra = '', status = 'published', images: string[] = []): ArticlePackage => ({
  dir: `${id.toLowerCase()}-${slug}`,
  metadata: meta(id, slug, extra, status),
  article,
  images,
});

describe('Reading Room build', () => {
  it('publishes only published articles, links them to each other and lists related cards', () => {
    const room = buildReadingRoom([
      pkg('CA-001', 'first', '## Start\n\nSee [the second](CA-002) and [the third](CA-003).'),
      pkg('CA-002', 'second', 'Body text here.'),
      pkg('CA-003', 'third', 'Draft body.', '', 'drafted'),
    ]);
    expect(room.errors).toEqual([]);
    expect(room.articles.map(a => a.view.id)).toEqual(['CA-002', 'CA-001']);
    const first = room.articles.find(a => a.view.id === 'CA-001')!;
    expect(first.view.html).toContain('<a href="/reading-room/second" data-article="CA-002" class="xref" data-xref-chip="Article" data-xref-meta="Reading Room · Astronomical and computational foundations" data-xref-title="Test article CA-002" data-xref-summary="Test excerpt." data-xref-action="Read" rel="noopener noreferrer" target="_blank">the second</a>');
    expect(first.view.html).toContain('and the third.');
    expect(first.pending).toEqual(['CA-003']);
    expect(first.view.related.map(r => r.slug)).toEqual(['second']);
    expect(first.view.pillar).toBe(2);
    expect(first.view.toc).toEqual([{ id: 'start', text: 'Start' }]);
    expect(first.canonical).toBe('https://www.celestialatlas.app/reading-room/first');
    expect(first.seo.title).toBe('Test SEO title CA-001');
  });

  it('serves package images from the article address', () => {
    const extra = 'image:\n  feature_url: "images/wheel.webp"\n  alt_text: "A chart wheel"\n  caption: "Illustrative"\n  credit: null';
    const room = buildReadingRoom([pkg('CA-001', 'first', '![Wheel](images/wheel.webp)', extra, 'published', ['images/wheel.webp'])]);
    expect(room.errors).toEqual([]);
    const a = room.articles[0];
    expect(a.view.image).toEqual({ src: '/reading-room/first/images/wheel.webp', alt: 'A chart wheel', caption: 'Illustrative', credit: null });
    expect(a.view.html).toContain('src="/reading-room/first/images/wheel.webp"');
    expect(a.social.image).toBe('/reading-room/first/images/wheel.webp');
    expect(a.social.imageAlt).toBe('A chart wheel');
  });

  it('stops the build for a published article that breaks the rules', () => {
    const room = buildReadingRoom([
      pkg('CA-001', 'first', '# Title\n\nText \u2014 with a dash. {Unverified}\n\n![x](images/missing.png)'),
      { ...pkg('CA-002', 'Bad Slug', 'x'), metadata: meta('CA-002', 'Bad Slug').replace('Ephemeris', 'Ephemeris\n  - c\n  - d\n  - e\n  - f') },
      { ...pkg('CA-003', 'third', 'x'), dir: 'ca-009-third' },
      { dir: 'ca-004-broken', metadata: 'id: CA-004\nstatus: [x]', article: '', images: [] },
    ]);
    const text = room.errors.join('\n');
    expect(text).toContain('must not have a "# " title');
    expect(text).toContain('em dash');
    expect(text).toContain('{Unverified}');
    expect(text).toContain('missing.png');
    expect(text).toContain('slug must be lowercase');
    expect(text).toContain('one to five tags');
    expect(text).toContain('folder name must start with ca-003-');
    expect(text).toContain('ca-004-broken/metadata.yaml: line 2');
  });

  it('shows the author affiliation in the byline and as an organisation in the JSON-LD', () => {
    const metadata = meta('CA-001', 'first').replace('  name: "Test Author"\n', '  name: "Test Author"\n  affiliation: "Test Org"\n');
    const room = buildReadingRoom([{ ...pkg('CA-001', 'first', 'Text.'), metadata }]);
    expect(room.errors).toEqual([]);
    expect(room.articles[0].view.author).toEqual({ name: 'Test Author', url: null, title: null, affiliation: 'Test Org' });
    const html = articleHtml(room.articles[0]);
    expect(html).toContain('By Test Author - Test Org');
    expect(html).toContain('"affiliation":{"@type":"Organization","name":"Test Org"}');
  });

  it('shows the author title before the affiliation and gives it to search engines as jobTitle', () => {
    const metadata = meta('CA-001', 'first').replace('  name: "Test Author"\n', '  name: "Test Author"\n  title: "Lead Researcher"\n  affiliation: "Test Org"\n');
    const room = buildReadingRoom([{ ...pkg('CA-001', 'first', 'Text.'), metadata }]);
    expect(room.errors).toEqual([]);
    const html = articleHtml(room.articles[0]);
    expect(html).toContain('By Test Author - Lead Researcher at Test Org');
    expect(html).toContain('"jobTitle":"Lead Researcher"');
  });

  it('stops the build for an {Unverified} mark that carries a note', () => {
    const room = buildReadingRoom([pkg('CA-001', 'first', 'A claim {Unverified: cite a source}.')]);
    expect(room.errors.join('\n')).toContain('{Unverified}');
  });

  it('leaves unpublished articles unchecked beyond their ID', () => {
    const room = buildReadingRoom([{ dir: 'ca-005-plan', metadata: 'id: CA-005\nstatus: planned\ntitle: null', article: '', images: [] }]);
    expect(room).toEqual({ articles: [], errors: [] });
  });

  it('refuses slugs the Reading Room uses for its own files', () => {
    const text = buildReadingRoom([pkg('CA-001', 'index', 'x'), pkg('CA-002', 'articles', 'x')]).errors.join('\n');
    expect(text).toContain('slug "index" is reserved');
    expect(text).toContain('slug "articles" is reserved');
  });

  it('requires the canonical address to be the site page', () => {
    const medium = meta('CA-001', 'first').replace('canonical_url: null', 'canonical_url: "https://medium.com/x"');
    const room = buildReadingRoom([{ ...pkg('CA-001', 'first', 'x'), metadata: medium }]);
    expect(room.errors.join('\n')).toContain('seo.canonical_url must be https://www.celestialatlas.app/reading-room/first');
  });

  it('reads no packages when the folder is missing', () => {
    expect(readPackages('/nonexistent/editorial/articles')).toEqual([]);
  });
});

describe('Reading Room pages', () => {
  const room = buildReadingRoom([
    pkg('CA-001', 'first', '## One\n\nText with <b>tags</b>.\n\n## Two\n\n## Three\n\nSee [the second](CA-002).', 'image:\n  feature_url: "images/w.webp"\n  alt_text: "A wheel"', 'published', ['images/w.webp']),
    pkg('CA-002', 'second', 'Body.'),
  ]);
  const first = room.articles.find(a => a.view.id === 'CA-001')!;

  it('lists articles by category with search, category buttons and tags', () => {
    const html = readingRoomHtml(room.articles.map(a => cardOf(a.view)));
    expect(html).toContain('<h1>Reading Room</h1>');
    expect(html).toContain('<link rel="canonical" href="https://www.celestialatlas.app/reading-room" />');
    expect(html).toContain('<input id="rr-q" type="search"');
    expect(html).toContain('<h2 id="cat-astronomy">Astronomical and computational foundations</h2>');
    expect(html).toContain('<button type="button" class="chip" data-cat="astronomy" aria-pressed="false">');
    expect(html).toContain('href="/reading-room?tag=birth-charts"');
    expect(html).toContain('<a href="/reading-room/first">Test article CA-001</a>');
    expect(html).toContain('"birth-charts":"Birth Charts"');
  });

  it('shows a plain note while nothing is published', () => {
    const html = readingRoomHtml([]);
    expect(html).toContain('The first articles are being written.');
    expect(html).not.toContain('<script>');
  });

  it('writes an article page with canonical, social and structured data', () => {
    const html = articleHtml(first);
    expect(html).toContain('<title>Test SEO title CA-001</title>');
    expect(html).toContain('<link rel="canonical" href="https://www.celestialatlas.app/reading-room/first" />');
    expect(html).toContain('<meta property="og:type" content="article" />');
    expect(html).toContain('<meta property="og:image" content="https://www.celestialatlas.app/reading-room/first/images/w.webp" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toContain('"datePublished":"2027-01-01"');
    expect(html).toContain('<h1>Test article CA-001</h1>');
    expect(html).toContain('By Test Author · <time datetime="2027-01-01">January 1, 2027</time> · 1 min read');
    expect(html).toContain('<nav class="toc"');
    expect(html).toContain('Text with &lt;b&gt;tags&lt;/b&gt;.');
    expect(html).toContain('<a href="/reading-room/second" data-article="CA-002" class="xref"');
    expect(html).toContain('<h2 id="related-h">Related reading</h2>');
    expect(html).toContain('href="/m/today">Open Celestial Atlas</a>');
    expect(html.match(/og:type/g)).toHaveLength(1);
  });
});

describe('Reading Room build output', () => {
  it('writes no index file in /reading-room, which the host would serve in place of the page', () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-'));
    writeReadingRoom(path.join(out, 'no-articles'), out);
    expect(fs.existsSync(path.join(out, 'reading-room.html'))).toBe(true);
    expect(fs.readdirSync(path.join(out, 'reading-room'))).toEqual(['articles.json']);
    fs.rmSync(out, { recursive: true, force: true });
  });

  it('turns link:<key> links into cross links with popup previews from metadata', () => {
    const links = `links:
  chart:
    kind: app
    meta: "Celestial Atlas · Stars"
    title: "Your birth chart"
    summary: "A chart wheel."
    url: "/m/stars/chart"
  carlson:
    kind: source
    meta: "Nature · 1985"
    title: "A Double-Blind Test"
    summary: "A study <of> astrologers."
    url: "https://doi.org/10.1038/318419a0"
  memo:
    kind: source
    meta: "Memo"
    title: "A memo"
    summary: "No address."
    url: "#bibliography"`;
    const room = buildReadingRoom([pkg('CA-001', 'first', 'Your [birth chart](link:chart) and ([Carlson 1985](link:carlson)), ([memo](link:memo)).', links)]);
    expect(room.errors).toEqual([]);
    const html = room.articles[0].view.html;
    expect(html).toContain('<a href="/m/stars/chart" class="xref" data-xref-chip="App" data-xref-meta="Celestial Atlas · Stars" data-xref-title="Your birth chart" data-xref-summary="A chart wheel." data-xref-action="Open in the app" rel="noopener noreferrer" target="_blank">birth chart</a>');
    expect(html).toContain('data-xref-summary="A study &lt;of&gt; astrologers." data-xref-action="Open source" rel="noopener noreferrer" target="_blank">Carlson 1985</a>');
    expect(html).toContain('<a href="#bibliography" class="xref" data-xref-chip="Source" data-xref-meta="Memo" data-xref-title="A memo" data-xref-summary="No address." data-xref-action="See the full reference" rel="noopener noreferrer" target="_blank">memo</a>');
  });

  it('stops the build for undefined or unsafe cross links', () => {
    const bad = `links:
  web:
    kind: app
    meta: "M"
    title: "T"
    summary: "S"
    url: "https://example.com"
  odd:
    kind: video
    meta: "M"
    title: "T"
    summary: "S"
    url: "https://example.com"
  thin:
    kind: source
    title: "T"
    url: "https://example.com"`;
    const room = buildReadingRoom([pkg('CA-001', 'first', 'See [this](link:missing).', bad)]);
    expect(room.errors).toEqual([
      'ca-001-first (CA-001): links.web.url must be an app address such as /m/stars/chart',
      'ca-001-first (CA-001): links.odd.kind must be app or source',
      'ca-001-first (CA-001): links.thin needs meta, title, summary and url',
      'ca-001-first (CA-001): article.md links to "link:missing", which metadata.yaml does not define under links',
    ]);
  });

  it('adds the popup script only to pages that have cross links', () => {
    const withLinks = buildReadingRoom([pkg('CA-001', 'first', 'See [the second](CA-002).'), pkg('CA-002', 'second', 'Plain text.')]);
    const page = (id: string) => articleHtml(withLinks.articles.find(a => a.view.id === id)!);
    expect(page('CA-001')).toContain("querySelectorAll('a.xref')");
    expect(page('CA-002')).not.toContain("querySelectorAll('a.xref')");
  });
});

