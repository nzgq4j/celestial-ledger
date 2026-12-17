// The Reading Room's Markdown: a small, strict subset, rendered to HTML with everything escaped.
//
// Blocks: ## and ### headings (the title is the page's only h1), paragraphs, "-" and "1." lists,
// "> " quotations, pipe tables, "---" rules and figures (a line holding only
// ![alt](src "caption")). Inline: **bold**, *italic*, `code` and [links](...). Raw HTML is shown as
// text, never interpreted.
//
// Links may be https:, http:, mailto:, site paths ("/..."), fragments ("#...") or another article
// by its roadmap ID ("CA-006", optionally "CA-006#section"). An article link resolves to the
// article's page while it is published; until then its text appears without a link and the ID is
// reported in `unresolved`, so the article can be updated when the other one is published.
//
// A link may also name a preview by key ("link:carlson-1985"), defined in the article's
// metadata.yaml under `links:`. It becomes a cross link carrying a short summary in data-xref-*
// attributes; the website and the app show it as a popup card on hover, and a click opens the
// link in a new tab. Published
// article links carry the same kind of preview. Unknown keys are reported in `unknownPreviews`.

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const ARTICLE_ID = /^CA-\d{3}$/;

export interface RenderOptions {
  /** The page address of a published article by its ID, or null when it is not published. */
  resolve: (id: string) => string | null;
  /** Where relative image sources point (the article's image folder). */
  imageBase?: string;
  /** The preview card for a "link:<key>" link, or null when the key is not defined. */
  preview?: (key: string) => LinkPreview | null;
  /** The preview card for a published article, by its ID. */
  articlePreview?: (id: string) => Omit<LinkPreview, 'href'> | null;
}

/** What a cross link's popup shows: a label chip, a line of context, a title, a summary and an action. */
export interface LinkPreview {
  href: string;
  chip: string;
  meta: string;
  title: string;
  summary: string;
  action: string;
}

/** Cross links open in a new tab, so the reader keeps their place in the article. */
const NEW_TAB = ' rel="noopener noreferrer" target="_blank"';

const xrefAttrs = (p: Omit<LinkPreview, 'href'>) =>
  ` class="xref" data-xref-chip="${esc(p.chip)}" data-xref-meta="${esc(p.meta)}" data-xref-title="${esc(p.title)}" data-xref-summary="${esc(p.summary)}" data-xref-action="${esc(p.action)}"`;

export interface Rendered {
  html: string;
  /** The h2 sections, for a contents list. */
  toc: { id: string; text: string }[];
  words: number;
  /** Article IDs linked from the text. */
  links: string[];
  /** Linked article IDs that are not published yet (shown as plain text). */
  unresolved: string[];
  /** "link:<key>" links whose key has no preview defined. */
  unknownPreviews: string[];
}

export const headingId = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

/** A link target that is allowed as written, or null. */
function safeHref(href: string): string | null {
  if (/^(https?:\/\/|mailto:)[^\s"<>]+$/i.test(href)) return href;
  if (/^\/(?!\/)[^\s"<>]*$/.test(href) || /^#[\w-]+$/.test(href)) return href;
  return null;
}

function inline(src: string, o: RenderOptions, links: Set<string>, unresolved: Set<string>, unknown: Set<string>): string {
  // Code spans and links are set aside first, so their contents are not read as emphasis. They are
  // marked with a private-use character, which is removed from the text beforehand.
  const held: string[] = [];
  const hold = (html: string) => `\uE000${held.push(html) - 1}\uE000`;
  let s = src.replace(/\uE000/g, '').replace(/`([^`]+)`/g, (_, code: string) => hold(`<code>${esc(code)}</code>`));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text: string, target: string) => {
    const label = inline(text, o, links, unresolved, unknown);
    const key = /^link:([A-Za-z_][\w-]*)$/.exec(target)?.[1];
    if (key) {
      const p = o.preview?.(key);
      const href = p && safeHref(p.href);
      if (!p || !href) { unknown.add(key); return hold(label); }
      return hold(`<a href="${esc(href)}"${xrefAttrs(p)}${NEW_TAB}>${label}</a>`);
    }
    const [id, frag] = target.split('#', 2);
    if (ARTICLE_ID.test(id)) {
      links.add(id);
      const page = o.resolve(id);
      if (!page) { unresolved.add(id); return hold(label); }
      const p = o.articlePreview?.(id);
      return hold(`<a href="${esc(page + (frag ? `#${headingId(frag)}` : ''))}" data-article="${id}"${p ? xrefAttrs(p) + NEW_TAB : ''}>${label}</a>`);
    }
    const href = safeHref(target);
    if (!href) return hold(label);
    const external = /^https?:/i.test(href);
    return hold(`<a href="${esc(href)}"${external ? ' rel="noopener noreferrer" target="_blank"' : ''}>${label}</a>`);
  });
  s = esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>')
    // _italic_ as well, but not inside words, so snake_case names keep their underscores.
    .replace(/(^|[^\w_])_([^_\s][^_]*?)_(?![\w_])/g, '$1<em>$2</em>');
  return s.replace(/\uE000(\d+)\uE000/g, (_, i: string) => held[Number(i)]);
}

const isTableRow = (l: string) => /^\s*\|.*\|\s*$/.test(l);
const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

export function renderMarkdown(source: string, o: RenderOptions): Rendered {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  const toc: Rendered['toc'] = [];
  const links = new Set<string>();
  const unresolved = new Set<string>();
  const unknown = new Set<string>();
  const used = new Map<string, number>();
  const il = (s: string) => inline(s, o, links, unresolved, unknown);
  const uniqueId = (text: string) => {
    const base = headingId(text);
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };
  let words = 0;
  const count = (s: string) => { words += s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length; };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const h = /^(#{2,4})\s+(.+?)\s*#*$/.exec(line);
    if (h) {
      const level = h[1].length;
      const text = h[2];
      const id = uniqueId(text);
      if (level === 2) toc.push({ id, text: text.replace(/[*`]/g, '') });
      count(text);
      out.push(`<h${level} id="${id}">${il(text)}</h${level}>`);
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { out.push('<hr />'); i++; continue; }

    const fig = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)\s*$/.exec(line);
    if (fig) {
      const [, alt, src, caption] = fig;
      const url = /^(https:\/\/|\/(?!\/))[^"'<>\s]*$/.test(src) ? src : /^[\w-][\w./-]*$/.test(src) && !src.includes('..') ? `${o.imageBase ?? ''}${src}` : null;
      if (url) {
        out.push(`<figure><img src="${esc(url)}" alt="${esc(alt)}" loading="lazy" />${caption ? `<figcaption>${il(caption)}</figcaption>` : ''}</figure>`);
      }
      i++;
      continue;
    }

    if (line.startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, ''));
      const paras = quote.join('\n').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
      paras.forEach(count);
      out.push(`<blockquote>${paras.map(p => `<p>${il(p.replace(/\n/g, ' '))}</p>`).join('')}</blockquote>`);
      continue;
    }

    const bullet = /^\s*[-*]\s+/;
    const numbered = /^\s*\d+[.)]\s+/;
    if (bullet.test(line) || numbered.test(line)) {
      const ordered = numbered.test(line);
      const marker = ordered ? numbered : bullet;
      const items: string[] = [];
      while (i < lines.length && lines[i].trim()) {
        if (marker.test(lines[i])) items.push(lines[i].replace(marker, ''));
        else if (/^\s+\S/.test(lines[i]) && items.length) items[items.length - 1] += ` ${lines[i].trim()}`;
        else break;
        i++;
      }
      items.forEach(count);
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map(t => `<li>${il(t)}</li>`).join('')}</${tag}>`);
      continue;
    }

    if (isTableRow(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const head = cells(line);
      const align = cells(lines[i + 1]).map(c => (/^:-+:$/.test(c) ? 'center' : /-+:$/.test(c) ? 'right' : ''));
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]));
      [head, ...rows].flat().forEach(count);
      const cell = (tag: 'th' | 'td', c: string, n: number) =>
        `<${tag}${align[n] ? ` style="text-align:${align[n]}"` : ''}${tag === 'th' ? ' scope="col"' : ''}>${il(c)}</${tag}>`;
      out.push(
        `<div class="table"><table><thead><tr>${head.map((c, n) => cell('th', c, n)).join('')}</tr></thead>` +
          `<tbody>${rows.map(r => `<tr>${r.map((c, n) => cell('td', c, n)).join('')}</tr>`).join('')}</tbody></table></div>`,
      );
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length && lines[i].trim() && !/^#{2,4}\s/.test(lines[i]) && !lines[i].startsWith('>') &&
      !bullet.test(lines[i]) && !numbered.test(lines[i]) && !/^(-{3,}|\*{3,})\s*$/.test(lines[i]) &&
      !(isTableRow(lines[i]) && para.length === 0)
    ) para.push(lines[i++].trim());
    if (!para.length) { out.push(`<p>${il(lines[i].trim())}</p>`); count(lines[i]); i++; continue; }
    const text = para.join(' ');
    count(text);
    out.push(`<p>${il(text)}</p>`);
  }

  return { html: out.join('\n'), toc, words, links: [...links], unresolved: [...unresolved], unknownPreviews: [...unknown] };
}

/** Reading time at about 230 words a minute, at least one minute. */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 230));
