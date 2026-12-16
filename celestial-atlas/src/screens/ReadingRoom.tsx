import { IonButton, IonSearchbar, IonSpinner } from '@ionic/react';
import { useState } from 'react';
import { fill, useStrings } from '../i18n';
import { PILLARS, matches, pillarById, tagSlug, type ArticleCard } from '../reading/catalog';
import { takeTag, useReadingIndex } from '../reading/room';
import { useApp } from '../state/store';
import css from './screens.module.css';

// The Reading Room inside the app: More › Reading Room. It reads the same published list as the
// website (/reading-room/articles.json, written by the website build), so a new article appears in
// the app as soon as the site is deployed. The articles are free and in English.

export function ArticleCardView({ a, onTag }: { a: ArticleCard; onTag?: (tag: string) => void }) {
  const app = useApp();
  const s = useStrings().reading;
  const date = new Date(`${a.datePublished.slice(0, 10)}T12:00:00Z`).toLocaleDateString(app.locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  return (
    <article className={`panel ${css.readingCard}`}>
      {a.image && <img src={a.image.src} alt={a.image.alt} loading="lazy" className={css.readingImage} />}
      <p className={css.readingMeta}>{pillarById(a.pillar)?.name}</p>
      <h3 className={css.readingTitle}>
        <a href={`/m/reading/${a.slug}`} lang="en" onClick={e => { e.preventDefault(); app.go('reading', a.slug); }}>{a.title}</a>
      </h3>
      <p className="small" lang="en" style={{ margin: 0 }}>{a.excerpt}</p>
      <p className={css.readingMeta}>{date} · {fill(s.minutes, { n: a.minutes })}</p>
      {onTag && (
        <div className={css.chipRow} lang="en">
          {a.tags.map(t => (
            <button key={t} type="button" className={css.chip} onClick={() => onTag(tagSlug(t))}>#{t}</button>
          ))}
        </div>
      )}
    </article>
  );
}

/** More › Reading Room: articles by category, with search and tag filters. */
export function ReadingRoom() {
  const app = useApp();
  const s = useStrings().reading;
  const [load, retry] = useReadingIndex();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState(0);
  const [tag, setTag] = useState(takeTag);

  const articles = load.state === 'ready' ? load.articles : [];
  const tagName = articles.flatMap(a => a.tags).find(t => tagSlug(t) === tag) ?? tag;
  const shown = articles.filter(a => (!cat || a.pillar === cat) && (!tag || a.tags.some(t => tagSlug(t) === tag)) && matches(a, query));
  const groups = PILLARS.map(p => ({ p, list: shown.filter(a => a.pillar === p.id) })).filter(g => g.list.length);
  const used = PILLARS.filter(p => articles.some(a => a.pillar === p.id));
  const filtered = !!(query.trim() || cat || tag);

  return (
    <section className="stack" style={{ gap: 16 }} aria-labelledby="reading-h">
      <div>
        <h2 id="reading-h" className="display" style={{ fontSize: 30, margin: "0 0 6px" }}>{s.section}</h2>
        <p className="small" style={{ margin: 0 }}>{s.intro}</p>
        {app.locale !== 'en' && <p className="small" style={{ margin: '6px 0 0' }}>{s.englishOnly}</p>}
      </div>

      {load.state === 'loading' && <IonSpinner name="dots" aria-label={s.section} />}
      {load.state === 'error' && (
        <div className="panel stack" style={{ gap: 12 }} role="alert">
          <p className="body" style={{ margin: 0 }}>{s.loadError}</p>
          <IonButton fill="outline" onClick={retry}>{s.retry}</IonButton>
        </div>
      )}
      {load.state === 'ready' && !articles.length && <p className={`panel ${css.empty}`}>{s.empty}</p>}

      {load.state === 'ready' && articles.length > 0 && (
        <>
          <IonSearchbar value={query} onIonInput={e => setQuery(e.detail.value ?? '')} placeholder={s.searchPlaceholder} aria-label={s.search} />
          <div className={css.chipRow} role="group" aria-label={s.categories} lang="en">
            <button type="button" className={`${css.chip} ${!cat ? css.chipOn : ''}`} aria-pressed={!cat} onClick={() => setCat(0)}>
              <span lang={app.locale}>{s.all}</span>
            </button>
            {used.map(p => (
              <button key={p.id} type="button" className={`${css.chip} ${cat === p.id ? css.chipOn : ''}`} aria-pressed={cat === p.id} onClick={() => setCat(p.id)}>{p.name}</button>
            ))}
          </div>
          <p className="small" role="status" aria-live="polite" style={{ margin: 0, minHeight: '1.4em' }}>
            {filtered && (
              <>
                {shown.length ? fill(s.count, { n: shown.length }) : s.noMatch}
                {tag && <> · {fill(s.tagged, { tag: tagName })}</>}
                {' · '}
                <button type="button" className={css.linkButton} onClick={() => { setQuery(''); setCat(0); setTag(''); }}>{s.clear}</button>
              </>
            )}
          </p>
          {groups.map(g => (
            <section key={g.p.id} className="stack" style={{ gap: 12 }} aria-labelledby={`rr-${g.p.slug}`}>
              <h3 id={`rr-${g.p.slug}`} className={css.readingGroup} lang="en">{g.p.name}</h3>
              <div className={css.readingGrid}>
                {g.list.map(a => <ArticleCardView key={a.id} a={a} onTag={setTag} />)}
              </div>
            </section>
          ))}
        </>
      )}
    </section>
  );
}
