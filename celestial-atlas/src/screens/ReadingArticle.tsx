import { IonButton, IonSpinner } from '@ionic/react';
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { fill, useStrings } from '../i18n';
import { openExternal } from '../platform/native';
import { READING_ROOM_PATH, articleJsonPath, authorRole, pillarById, type ArticleView } from '../reading/catalog';
import { useApp } from '../state/store';
import { parsePath } from '../state/router';
import { openTag } from '../reading/room';
import { ArticleCardView } from './ReadingRoom';
import css from './screens.module.css';

type XrefPop = { href: string; chip: string; meta: string; title: string; summary: string; action: string; top: number; link: HTMLElement };

type Load = { state: 'loading' } | { state: 'missing' } | { state: 'error' } | { state: 'ready'; article: ArticleView };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** One Reading Room article in the app (/m/reading/<slug>). Free, and readable without an account. */
export function ReadingArticle() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.reading;
  const slug = app.route.sub ?? '';
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; load: Load } | null>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const shell = useRef<HTMLElement>(null);
  const [pop, setPop] = useState<XrefPop | null>(null);
  const valid = SLUG.test(slug);
  const key = `${slug}#${attempt}`;

  useEffect(() => {
    if (!valid) return;
    let live = true;
    fetch(articleJsonPath(slug), { cache: 'no-cache' })
      .then(r => (r.status === 404 ? null : r.ok ? (r.json() as Promise<ArticleView>) : Promise.reject(new Error(String(r.status)))))
      .then(a => { if (live) setResult({ key, load: a && a.slug === slug ? { state: 'ready', article: a } : { state: 'missing' } }); })
      .catch(() => { if (live) setResult({ key, load: { state: 'error' } }); });
    return () => { live = false; };
  }, [slug, valid, key]);
  const load: Load = !valid ? { state: 'missing' } : result?.key === key ? result.load : { state: 'loading' };

  const ready = load.state === 'ready';
  useEffect(() => { if (ready) top.current?.focus(); }, [ready, slug]);

  // Where a link goes: other articles open here, app addresses open that screen, section links
  // scroll, and everything else opens outside the app.
  const follow = (href: string) => {
    const article = new RegExp(`^${READING_ROOM_PATH}/([a-z0-9-]+)(#[\\w-]+)?$`).exec(href);
    if (article) { app.go('reading', article[1]); return; }
    if (/^\/m(\/|$)/.test(href)) { const r = parsePath(href); app.go(r.tab, r.sub); return; }
    if (href.startsWith('#')) { document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (/^(https?:|mailto:)/.test(href)) { void openExternal(href); return; }
    if (href.startsWith('/')) void openExternal(`${window.location.origin}${href}`);
  };

  // Links in the article are followed on click or tap. Hovering over a cross link (class "xref")
  // with a mouse shows its popup card, which stays open while the pointer is on the link or card.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const link = (e.target as HTMLElement).closest('a');
    if (!link) return;
    e.preventDefault();
    setPop(null);
    follow(link.getAttribute('href') ?? '');
  };
  const hideTimer = useRef(0);
  const keepPop = () => window.clearTimeout(hideTimer.current);
  const dropPop = () => { keepPop(); hideTimer.current = window.setTimeout(() => setPop(null), 250); };
  const onPointerOver = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const link = (e.target as HTMLElement).closest('a.xref');
    if (!(link instanceof HTMLElement) || !shell.current) return;
    keepPop();
    if (pop?.link === link) return;
    const d = link.dataset;
    const top = link.getBoundingClientRect().bottom - shell.current.getBoundingClientRect().top + 8;
    setPop({ href: link.getAttribute('href') ?? '', chip: d.xrefChip ?? '', meta: d.xrefMeta ?? '', title: d.xrefTitle ?? '', summary: d.xrefSummary ?? '', action: d.xrefAction ?? '', top, link });
  };
  const onPointerOut = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && (e.target as HTMLElement).closest('a.xref')) dropPop();
  };
  useEffect(() => () => window.clearTimeout(hideTimer.current), []);
  useEffect(() => {
    if (!pop) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setPop(null); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [pop]);
  const toTag = (tag: string) => { openTag(tag); app.go('profile', 'reading'); };

  if (load.state === 'loading') return <IonSpinner name="dots" aria-label={s.section} />;
  if (load.state === 'error' || load.state === 'missing') {
    return (
      <div className="panel stack" style={{ gap: 12 }} role="alert">
        <p className="body" style={{ margin: 0 }}>{load.state === 'missing' ? s.notFound : s.loadError}</p>
        {load.state === 'error' && <IonButton fill="outline" onClick={() => setAttempt(n => n + 1)}>{s.retry}</IonButton>}
        <IonButton fill="clear" onClick={() => app.go('profile', 'reading')}>{s.section}</IonButton>
      </div>
    );
  }

  const a = load.article;
  const date = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString(app.locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const meta = [
    a.author ? fill(s.byline, { name: authorRole(a.author) ? `${a.author.name} - ${authorRole(a.author)}` : a.author.name }) : '',
    date(a.datePublished),
    a.dateModified && a.dateModified.slice(0, 10) !== a.datePublished.slice(0, 10) ? fill(s.updated, { date: date(a.dateModified) }) : '',
    fill(s.minutes, { n: a.minutes }),
  ].filter(Boolean).join(' · ');

  return (
    <article ref={shell} className={`stack ${css.reading}`} style={{ gap: 14, maxWidth: 720, position: 'relative' }} lang="en">
      <p className={css.readingMeta}>
        <button type="button" className={css.linkButton} onClick={() => app.go('profile', 'reading')} lang={app.locale}>{s.section}</button>
        {' › '}{pillarById(a.pillar)?.name}
      </p>
      <h1 ref={top} tabIndex={-1} className={css.readingHeadline}>{a.title}</h1>
      <p className={css.readingDeck}>{a.subtitle}</p>
      <p className="small" style={{ margin: 0 }} lang={app.locale}>{meta}</p>
      <div className={css.chipRow}>
        {a.tags.map(t => <button key={t} type="button" className={css.chip} onClick={() => toTag(t)}>#{t}</button>)}
      </div>
      {a.image && (
        <figure className={css.readingFigure}>
          <img src={a.image.src} alt={a.image.alt} />
          {(a.image.caption || a.image.credit) && <figcaption className="small">{[a.image.caption, a.image.credit].filter(Boolean).join(' ')}</figcaption>}
        </figure>
      )}
      {a.toc.length >= 3 && (
        <nav className={`panel ${css.readingToc}`} aria-labelledby="toc-h">
          <h2 id="toc-h" className={css.readingMeta} lang={app.locale}>{s.contents}</h2>
          <ol>{a.toc.map(t => <li key={t.id}><a href={`#${t.id}`} onClick={e => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.text}</a></li>)}</ol>
        </nav>
      )}
      {/* The body is HTML the website build rendered from the article's Markdown, with all text escaped
          and only safe links kept (src/reading/markdown.ts). */}
      <div className={css.readingBody} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut} dangerouslySetInnerHTML={{ __html: a.html }} />
      {pop && (
        <div className={css.xrefPop} style={{ top: pop.top }} role="tooltip" onPointerEnter={keepPop} onPointerLeave={dropPop}>
          <p className={css.xrefKicker}><span className={css.xrefChip}>{pop.chip}</span><span>{pop.meta}</span></p>
          <p className={css.xrefTitle}>{pop.title}</p>
          <p className={css.xrefSummary}>{pop.summary}</p>
          <button type="button" className={css.linkButton} onClick={() => { const h = pop.href; setPop(null); follow(h); }}>{pop.action} →</button>
        </div>
      )}
      <ReadEnd pillar={a.pillar} />
      {a.cta && <p className={`panel ${css.readingCta}`}>{a.cta}</p>}
      {a.mediumUrl && (
        <p className="small" lang={app.locale}>
          <button type="button" className={css.linkButton} onClick={() => void openExternal(a.mediumUrl!)}>{s.medium}</button>
        </p>
      )}
      {a.related.length > 0 && (
        <section className="stack" style={{ gap: 12 }} aria-labelledby="related-h">
          <h2 id="related-h" className={css.readingGroup} lang={app.locale}>{s.related}</h2>
          <div className={css.readingGrid}>{a.related.map(r => <ArticleCardView key={r.id} a={r} />)}</div>
        </section>
      )}
    </article>
  );
}

/** A marker after the article body: once it scrolls into view, the article counts as read to the end. */
function ReadEnd({ pillar }: { pillar: number }) {
  const { noteActivity } = useApp();
  const mark = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = mark.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const seen = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { noteActivity({ kind: 'article', pillar }); seen.disconnect(); }
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [pillar, noteActivity]);
  return <div ref={mark} aria-hidden="true" data-read-end="" style={{ height: 1 }} />;
}
