// Reads the Reading Room's article packages (editorial/articles/<id>-<slug>/, the format set out
// in editorial/roadmap.md section 10) and turns the published ones into what the website pages
// and the app show. Only an article whose metadata.yaml says status "published", with a
// publication date, goes on the site. A published article that breaks a rule below stops the
// build with a list of what to fix, so nothing half-finished goes live.
import fs from 'node:fs';
import path from 'node:path';
import { PILLARS, articlePath, type ArticleCard, type ArticleView } from './src/reading/catalog.ts';
import { ARTICLE_ID, readingMinutes, renderMarkdown, type LinkPreview } from './src/reading/markdown.ts';
import { parseYaml, YamlError, type YamlValue } from './src/reading/yaml.ts';

export const SITE = 'https://www.celestialatlas.app';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Not article slugs: index.* would be served at /reading-room in place of the page, and
 * articles.json is the published list. */
const RESERVED_SLUGS = new Set(['index', 'articles']);
const DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2}))?$/;
const IMAGE_FILE = /^images\/[\w-]+(?:\.[\w-]+)*\.(png|jpe?g|webp|avif|gif|svg)$/i;

export interface ArticlePackage {
  /** The folder name, e.g. ca-001-how-astrology-readings-work. */
  dir: string;
  metadata: string;
  article: string;
  /** Files in the package's images folder, as "images/<name>". */
  images: string[];
}

/** One published article, with everything the pages need. */
export interface Published {
  view: ArticleView;
  dir: string;
  seo: { title: string; description: string };
  social: { title: string; description: string; image: string | null; imageAlt: string | null };
  canonical: string;
  /** Article IDs linked in the text that are not published yet, shown as plain text for now. */
  pending: string[];
  /** Image files to copy to /reading-room/<slug>/images/. */
  images: string[];
}

export interface ReadingRoom {
  articles: Published[];
  errors: string[];
}

type Fields = { [key: string]: YamlValue };
const isMap = (v: YamlValue | undefined): v is Fields => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: YamlValue | undefined): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);
const sub = (m: Fields, key: string): Fields => (isMap(m[key]) ? (m[key] as Fields) : {});

const PREVIEW_KINDS: Record<string, { chip: string; action: string }> = {
  app: { chip: 'App', action: 'Open in the app' },
  source: { chip: 'Source', action: 'Open source' },
};

/** The popup cards an article defines under `links:` in metadata.yaml, by key. Each entry has
 * kind (app or source), meta (a short line of context), title, summary and url. App links go to
 * the app at /m/...; sources go to an https address, or to a section of the article itself
 * (such as #bibliography) when the source has no address to link to. */
function linkPreviews(value: YamlValue | undefined, fail: (msg: string) => void): Map<string, LinkPreview> {
  const out = new Map<string, LinkPreview>();
  if (value === undefined || value === null) return out;
  if (!isMap(value)) { fail('links must be a map of preview keys'); return out; }
  for (const [key, entry] of Object.entries(value)) {
    const e = isMap(entry) ? entry : {};
    const kind = PREVIEW_KINDS[str(e.kind) ?? ''];
    const [meta, title, summary, url] = [str(e.meta), str(e.title), str(e.summary), str(e.url)];
    if (!kind) { fail(`links.${key}.kind must be app or source`); continue; }
    if (!meta || !title || !summary || !url) { fail(`links.${key} needs meta, title, summary and url`); continue; }
    const appLink = /^\/m\/[a-z0-9/-]*$/.test(url);
    const sourceLink = /^https:\/\/[^\s"<>]+$/.test(url) || /^#[\w-]+$/.test(url);
    if (str(e.kind) === 'app' ? !appLink : !sourceLink) {
      fail(`links.${key}.url must be ${str(e.kind) === 'app' ? 'an app address such as /m/stars/chart' : 'an https address or a section such as #bibliography'}`);
      continue;
    }
    out.set(key, { href: url, chip: kind.chip, meta, title, summary, action: url.startsWith('#') ? 'See the full reference' : kind.action });
  }
  return out;
}

/** Builds the Reading Room from article packages. Pure, so it can be tested without files. */
export function buildReadingRoom(packages: ArticlePackage[]): ReadingRoom {
  const errors: string[] = [];
  const drafts: { pkg: ArticlePackage; m: Fields }[] = [];

  for (const pkg of packages) {
    let m: Fields;
    try {
      m = parseYaml(pkg.metadata);
    } catch (e) {
      errors.push(`${pkg.dir}/metadata.yaml: ${e instanceof YamlError ? e.message : String(e)}`);
      continue;
    }
    const id = str(m.id);
    if (!id || !ARTICLE_ID.test(id)) {
      errors.push(`${pkg.dir}: id must look like CA-001`);
      continue;
    }
    if (!pkg.dir.startsWith(`${id.toLowerCase()}-`)) errors.push(`${pkg.dir}: the folder name must start with ${id.toLowerCase()}-`);
    if (m.status === 'published') drafts.push({ pkg, m });
  }

  // Which IDs are going live, so inline links can resolve before any article is rendered.
  const live = new Map<string, string>();
  const livePreview = new Map<string, Omit<LinkPreview, 'href'>>();
  for (const { m } of drafts) {
    const id = str(m.id)!;
    const slug = str(m.slug);
    if (live.has(id)) errors.push(`${id}: published twice`);
    if (slug) live.set(id, slug);
    const title = str(m.title);
    const excerpt = str(m.excerpt);
    const pillar = PILLARS.find(p => p.name === str(m.pillar));
    if (title && excerpt) livePreview.set(id, { chip: 'Article', meta: `Reading Room${pillar ? ` · ${pillar.name}` : ''}`, title, summary: excerpt, action: 'Read' });
  }
  const slugs = new Set<string>();
  const relatedIds = new Map<string, string[]>();

  const articles: Published[] = [];
  for (const { pkg, m } of drafts) {
    const id = str(m.id)!;
    const where = `${pkg.dir} (${id})`;
    const fail = (msg: string) => errors.push(`${where}: ${msg}`);
    const seo = sub(m, 'seo');
    const pub = sub(m, 'publication');
    const image = sub(m, 'image');
    const social = sub(m, 'social');
    const engagement = sub(m, 'engagement');
    const author = sub(m, 'author');

    const title = str(m.title);
    const subtitle = str(m.subtitle);
    const slug = str(m.slug);
    const excerpt = str(m.excerpt);
    if (!title) fail('title is required');
    if (!subtitle) fail('subtitle is required');
    if (!excerpt) fail('excerpt is required');
    if (!slug || !SLUG.test(slug)) fail('slug must be lowercase words joined by hyphens');
    else if (RESERVED_SLUGS.has(slug)) fail(`slug "${slug}" is reserved for the Reading Room's own files`);
    else if (slugs.has(slug)) fail(`slug "${slug}" is used by another article`);
    else slugs.add(slug);

    const pillarName = str(m.pillar);
    const pillar = PILLARS.find(p => p.name.toLowerCase() === pillarName?.toLowerCase());
    if (!pillar) fail(`pillar must be one of: ${PILLARS.map(p => p.name).join('; ')}`);

    const seoTitle = str(seo.title);
    const seoDescription = str(seo.description);
    if (!seoTitle) fail('seo.title is required');
    if (!seoDescription) fail('seo.description is required');

    const topics = Array.isArray(m.topics) ? m.topics.map(str) : [];
    if (!topics.length || topics.length > 5 || topics.some(t => !t)) fail('topics must list one to five tags');

    const authorName = str(author.name);
    const authorUrl = str(author.url);
    const authorTitle = str(author.title);
    const authorAffiliation = str(author.affiliation);
    if (!authorName) fail('author.name is required');
    if (authorUrl && !/^https:\/\//.test(authorUrl)) fail('author.url must start with https://');

    const published = str(pub.date_published);
    const modified = str(pub.date_modified);
    if (!published || !DATE.test(published)) fail('publication.date_published must be an ISO 8601 date');
    if (modified && (!DATE.test(modified) || (published && modified < published)))
      fail('publication.date_modified must be an ISO 8601 date on or after date_published');
    const medium = str(pub.medium_url);
    if (medium && !/^https:\/\/[^\s"<>]+$/.test(medium)) fail('publication.medium_url must start with https://');

    const canonical = slug ? `${SITE}${articlePath(slug)}` : '';
    const declared = str(seo.canonical_url);
    if (declared && declared !== canonical) fail(`seo.canonical_url must be ${canonical} (or empty)`);

    const imageUrl = (src: string | null, field: string): string | null => {
      if (!src) return null;
      if (IMAGE_FILE.test(src) && pkg.images.includes(src)) return `${articlePath(slug ?? '')}/${src}`;
      fail(`${field} must name a file in this package's images folder, e.g. images/feature.webp (the site serves images from itself only)`);
      return null;
    };
    const feature = imageUrl(str(image.feature_url), 'image.feature_url');
    const alt = str(image.alt_text);
    if (feature && !alt) fail('image.alt_text is required with a feature image');
    const ogImage = imageUrl(str(social.og_image), 'social.og_image') ?? feature;
    const ogAlt = str(social.og_image_alt) ?? (ogImage === feature ? alt : null);
    if (ogImage && !ogAlt) fail('social.og_image_alt is required with a social image');

    const related = Array.isArray(engagement.related_article_ids) ? engagement.related_article_ids.map(str) : [];
    if (related.some(r => !r || !ARTICLE_ID.test(r))) fail('engagement.related_article_ids must list IDs like CA-002');

    // The writing guide's rules a build can check.
    const body = pkg.article;
    if (!body.trim()) fail('article.md is empty');
    if (/^# /m.test(body)) fail('article.md must not have a "# " title; the page title comes from metadata.yaml');
    if (body.includes('\u2014')) fail('article.md contains an em dash, which the writing guide does not allow');
    // Marks may carry a note on what would confirm the claim: {Unverified: ...}.
    if (/\{Unverified\b/i.test(body)) fail('article.md still has {Unverified} marks');

    const previews = linkPreviews(m.links, fail);
    const rendered = renderMarkdown(body, {
      resolve: target => (live.has(target) ? articlePath(live.get(target)!) : null),
      imageBase: `${articlePath(slug ?? '')}/`,
      preview: key => previews.get(key) ?? null,
      articlePreview: target => livePreview.get(target) ?? null,
    });
    for (const key of rendered.unknownPreviews) fail(`article.md links to "link:${key}", which metadata.yaml does not define under links`);
    for (const src of body.matchAll(/^!\[[^\]]*\]\((\S+?)(?:\s+"[^"]*")?\)\s*$/gm)) {
      const file = src[1];
      if (!(IMAGE_FILE.test(file) && pkg.images.includes(file)))
        fail(`article.md shows ${file}; images must be files in this package's images folder`);
    }

    if (!title || !subtitle || !excerpt || !slug || !pillar || !published || !authorName) continue;
    relatedIds.set(id, (related as string[]).filter(r => live.has(r) && r !== id));
    articles.push({
      dir: pkg.dir,
      canonical,
      seo: { title: seoTitle ?? title, description: seoDescription ?? excerpt },
      social: {
        title: str(social.og_title) ?? title,
        description: str(social.og_description) ?? (seoDescription ?? excerpt),
        image: ogImage,
        imageAlt: ogAlt,
      },
      pending: rendered.unresolved,
      images: pkg.images,
      view: {
        id,
        slug,
        title,
        subtitle,
        excerpt,
        pillar: pillar.id,
        tags: topics as string[],
        datePublished: published,
        dateModified: modified,
        minutes: readingMinutes(rendered.words),
        image: feature ? { src: feature, alt: alt ?? '', caption: str(image.caption), credit: str(image.credit) } : null,
        html: rendered.html,
        toc: rendered.toc,
        related: [],
        author: { name: authorName, url: authorUrl, title: authorTitle, affiliation: authorAffiliation },
        cta: str(engagement.primary_cta),
        mediumUrl: medium,
      },
    });
  }

  // Related articles become cards once every article is known.
  const cards = new Map(articles.map(a => [a.view.id, cardOf(a.view)]));
  for (const a of articles)
    a.view.related = (relatedIds.get(a.view.id) ?? []).map(r => cards.get(r)).filter((c): c is ArticleCard => !!c);
  articles.sort((a, b) => (b.view.datePublished.localeCompare(a.view.datePublished) || a.view.id.localeCompare(b.view.id)));
  return { articles, errors };
}

export const cardOf = (v: ArticleView): ArticleCard => ({
  id: v.id,
  slug: v.slug,
  title: v.title,
  subtitle: v.subtitle,
  excerpt: v.excerpt,
  pillar: v.pillar,
  tags: v.tags,
  datePublished: v.datePublished,
  dateModified: v.dateModified,
  minutes: v.minutes,
  image: v.image ? { src: v.image.src, alt: v.image.alt } : null,
});

/** Reads every package under editorial/articles. Missing folder: no articles. */
export function readPackages(articlesDir: string): ArticlePackage[] {
  if (!fs.existsSync(articlesDir)) return [];
  return fs
    .readdirSync(articlesDir, { withFileTypes: true })
    .filter(d => d.isDirectory() && /^ca-\d{3}-/.test(d.name))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(d => {
      const dir = path.join(articlesDir, d.name);
      const read = (f: string) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : '');
      const imagesDir = path.join(dir, 'images');
      const images = fs.existsSync(imagesDir)
        ? fs.readdirSync(imagesDir, { withFileTypes: true }).filter(f => f.isFile()).map(f => `images/${f.name}`)
        : [];
      return { dir: d.name, metadata: read('metadata.yaml'), article: read('article.md'), images };
    });
}
