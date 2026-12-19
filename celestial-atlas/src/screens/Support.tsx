import { IonButton, IonIcon, IonSearchbar } from '@ionic/react';
import { arrowBackOutline, arrowForwardOutline, bookOutline, chatbubblesOutline, compassOutline, helpBuoyOutline, mailOutline, sparklesOutline, trailSignOutline } from 'ionicons/icons';
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fill, useStrings } from '../i18n';
import { useApp } from '../state/store';
import { parsePath } from '../state/router';
import { ARTICLES, CONTACT_EMAIL, FAQS, TOPICS, articleBySlug, topicById } from '../support/content';
import { search, type Hit } from '../support/search';
import type { Article, Block, Faq, Shot, TopicId } from '../support/types';
import { PageTitle, SectionHead } from '../ui/SectionHead';
import css from './support.module.css';

// More › Settings › Support: guides with screenshots, a searchable knowledge base and
// frequently asked questions. The content is bundled (src/support/content.ts), so Support
// opens without a connection and without an account. Guides and answers are in English.

/** Text with **bold** UI labels and [label](target) links: a support slug, or app:<path> for a screen. */
function Rich({ text }: { text: string }) {
  const app = useApp();
  const parts: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<strong key={m.index}>{m[1]}</strong>);
    else {
      const target = m[3];
      const appPath = target.startsWith('app:') ? target.slice(4) : null;
      const href = appPath ? `/m/${appPath}` : `/m/support/${target}`;
      parts.push(
        <a key={m.index} href={href} onClick={e => {
          e.preventDefault();
          if (appPath) { const r = parsePath(`/${appPath}`); app.go(r.tab, r.sub); } else app.go('support', target);
        }}>{m[2]}</a>,
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function ShotView({ shot }: { shot: Shot }) {
  return (
    <figure className={css.shot}>
      <img src={`/help/${shot.file}`} alt={shot.alt} loading="lazy" width={390} height={696} />
      {shot.caption && <figcaption><Rich text={shot.caption} /></figcaption>}
    </figure>
  );
}

function BlockView({ b }: { b: Block }) {
  const app = useApp();
  const s = useStrings().support;
  switch (b.kind) {
    case 'p': return <p className={css.p}><Rich text={b.text} /></p>;
    case 'h': return <h2 className={css.h}>{b.text}</h2>;
    case 'list': return <ul className={css.list}>{b.items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>;
    case 'tip': return <p className={css.tip}><IonIcon aria-hidden="true" icon={sparklesOutline} /><span><Rich text={b.text} /></span></p>;
    case 'shot': return <ShotView shot={b.shot} />;
    case 'go': return (
      <IonButton fill="outline" className={css.go} onClick={() => app.go(b.link.tab, b.link.sub)}>
        {b.link.label}
        <IonIcon aria-hidden="true" slot="end" icon={arrowForwardOutline} />
      </IonButton>
    );
    case 'steps': return (
      <ol className={css.steps}>
        {b.steps.map((st, i) => (
          <li key={i} className={css.step}>
            <span className={css.stepNo} aria-hidden="true">{i + 1}</span>
            <div className={css.stepBody}>
              <p className={css.stepLabel}>{fill(s.step, { n: i + 1 })}</p>
              <p className={css.p}><Rich text={st.text} /></p>
              {st.shot && <ShotView shot={st.shot} />}
            </div>
          </li>
        ))}
      </ol>
    );
  }
}

function ArticleLink({ a }: { a: Article }) {
  const app = useApp();
  const s = useStrings().support;
  return (
    <a className={`panel ${css.card}`} href={`/m/support/${a.slug}`} onClick={e => { e.preventDefault(); app.go('support', a.slug); }}>
      <span className={css.meta}>{a.kind === 'guide' ? s.guide : s.article} · <span lang="en">{topicById(a.topic)?.name}</span></span>
      <span className={css.cardTitle} lang="en">{a.title}</span>
      <span className={css.cardCopy} lang="en">{a.summary}</span>
    </a>
  );
}

function FaqItem({ f, open }: { f: Faq; open?: boolean }) {
  return (
    <details className={css.faq} open={open}>
      <summary lang="en">{f.q}</summary>
      <p className={css.p} lang="en"><Rich text={f.a} /></p>
    </details>
  );
}

function Results({ hits }: { hits: Hit[] }) {
  return (
    <div className="stack" style={{ gap: 10 }}>
      {hits.map(h => h.kind === 'article'
        ? <ArticleLink key={`a-${h.item.slug}`} a={h.item} />
        : <FaqItem key={`f-${h.item.id}`} f={h.item} />)}
    </div>
  );
}

function Hub() {
  const app = useApp();
  const s = useStrings().support;
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<TopicId | null>(null);
  const hits = useMemo(() => search(query, ARTICLES, FAQS), [query]);
  const searching = !!query.trim();
  const featured = ARTICLES.filter(a => a.featured);
  const intentions = ARTICLES.filter(a => a.topic === 'intentions');
  const guides = ARTICLES.filter(a => a.kind === 'guide' && a.topic !== 'intentions');
  const used = TOPICS.filter(t => ARTICLES.some(a => a.topic === t.id));
  const kb = ARTICLES.filter(a => !topic || a.topic === topic);
  const faqTopics = TOPICS.filter(t => FAQS.some(f => f.topic === t.id));

  return (
    <div className="stack" style={{ gap: 26 }}>
      <div className="stack" style={{ gap: 8 }}>
        <PageTitle icon={helpBuoyOutline} tone="teal" title={s.title} />
        <p className="small" style={{ margin: 0 }}>{s.intro}</p>
        {app.locale !== 'en' && <p className="small" style={{ margin: 0 }}>{s.englishOnly}</p>}
      </div>

      <div className="stack" style={{ gap: 6 }}>
        <IonSearchbar value={query} onIonInput={e => setQuery(e.detail.value ?? '')} placeholder={s.searchPlaceholder} aria-label={s.search} />
        <p className="small" role="status" aria-live="polite" style={{ margin: 0, minHeight: '1.4em' }}>
          {searching && (
            <>
              {hits.length ? fill(s.results, { n: hits.length }) : s.noMatch}
              {' · '}
              <button type="button" className={css.linkButton} onClick={() => setQuery('')}>{s.clear}</button>
            </>
          )}
        </p>
        {searching && <Results hits={hits} />}
      </div>

      {!searching && (
        <>
          {featured.length > 0 && (
            <section className="stack" style={{ gap: 12 }} aria-labelledby="support-start">
              <SectionHead id="support-start" icon={compassOutline} tone="amber" title={s.startHere} />
              <div className={css.grid}>{featured.map(a => <ArticleLink key={a.slug} a={a} />)}</div>
            </section>
          )}

          {intentions.length > 0 && (
            <section className="stack" style={{ gap: 12 }} aria-labelledby="support-intentions">
              <SectionHead id="support-intentions" icon={sparklesOutline} tone="violet" title={s.intentions} />
              <p className="small" style={{ margin: 0 }}>{s.intentionsCopy}</p>
              <div className={css.grid}>{intentions.map(a => <ArticleLink key={a.slug} a={a} />)}</div>
            </section>
          )}

          {guides.length > 0 && (
            <section className="stack" style={{ gap: 12 }} aria-labelledby="support-guides">
              <SectionHead id="support-guides" icon={trailSignOutline} tone="teal" title={s.guides} />
              <p className="small" style={{ margin: 0 }}>{s.guidesCopy}</p>
              <div className={css.grid}>{guides.map(a => <ArticleLink key={a.slug} a={a} />)}</div>
            </section>
          )}

          <section className="stack" style={{ gap: 12 }} aria-labelledby="support-kb">
            <SectionHead id="support-kb" icon={bookOutline} tone="amber" title={s.kb} />
            <p className="small" style={{ margin: 0 }}>{s.kbCopy}</p>
            <div className={css.chipRow} role="group" aria-label={s.topics}>
              <button type="button" className={`${css.chip} ${!topic ? css.chipOn : ''}`} aria-pressed={!topic} onClick={() => setTopic(null)}>{s.all}</button>
              {used.map(t => (
                <button key={t.id} type="button" lang="en" className={`${css.chip} ${topic === t.id ? css.chipOn : ''}`} aria-pressed={topic === t.id} onClick={() => setTopic(t.id)}>{t.name}</button>
              ))}
            </div>
            <div className={css.grid}>{kb.map(a => <ArticleLink key={a.slug} a={a} />)}</div>
          </section>

          <section className="stack" style={{ gap: 12 }} aria-labelledby="support-faq">
            <SectionHead id="support-faq" icon={chatbubblesOutline} tone="violet" title={s.faq} />
            {faqTopics.map(t => (
              <Fragment key={t.id}>
                <h3 className={css.group} lang="en">{t.name}</h3>
                <div className="stack" style={{ gap: 8 }}>
                  {FAQS.filter(f => f.topic === t.id).map(f => <FaqItem key={f.id} f={f} />)}
                </div>
              </Fragment>
            ))}
          </section>

          <Contact />
        </>
      )}
    </div>
  );
}

function Contact() {
  const s = useStrings().support;
  return (
    <section className={`panel stack ${css.contact}`} style={{ gap: 10 }} aria-labelledby="support-contact">
      <SectionHead id="support-contact" icon={mailOutline} tone="teal" title={s.contact} level={3} />
      <p className="small" style={{ margin: 0 }}>{s.contactCopy}</p>
      <IonButton fill="outline" href={`mailto:${CONTACT_EMAIL}`}>
        <IonIcon aria-hidden="true" slot="start" icon={mailOutline} />
        {s.emailUs}
      </IonButton>
      <p className="small" style={{ margin: 0 }}>{CONTACT_EMAIL}</p>
    </section>
  );
}

function ArticleView({ a }: { a: Article }) {
  const app = useApp();
  const s = useStrings().support;
  const related = (a.related ?? []).map(articleBySlug).filter((x): x is Article => !!x);
  const questions = FAQS.filter(f => f.topic === a.topic);
  useEffect(() => { document.querySelector('ion-content')?.scrollToTop(0); }, [a.slug]);
  return (
    <article className="stack" style={{ gap: 18 }} aria-labelledby="support-article">
      <div>
        <IonButton fill="clear" size="small" className={css.backLink} onClick={() => app.go('support')}>
          <IonIcon aria-hidden="true" slot="start" icon={arrowBackOutline} />
          {s.back}
        </IonButton>
      </div>
      <header className="stack" style={{ gap: 8 }}>
        <p className={css.meta}>{a.kind === 'guide' ? s.guide : s.article} · <span lang="en">{topicById(a.topic)?.name}</span></p>
        <h1 id="support-article" className={css.title} lang="en">{a.title}</h1>
        <p className={css.lede} lang="en">{a.summary}</p>
      </header>
      <div className={`stack ${css.body}`} style={{ gap: 14 }} lang="en">
        {a.blocks.map((b, i) => <BlockView key={i} b={b} />)}
      </div>
      {related.length > 0 && (
        <section className="stack" style={{ gap: 10 }} aria-labelledby="support-related">
          <h2 id="support-related" className={css.h}>{s.related}</h2>
          <div className={css.grid}>{related.map(r => <ArticleLink key={r.slug} a={r} />)}</div>
        </section>
      )}
      {questions.length > 0 && (
        <section className="stack" style={{ gap: 8 }} aria-labelledby="support-questions">
          <h2 id="support-questions" className={css.h}>{s.faq}</h2>
          {questions.map(f => <FaqItem key={f.id} f={f} />)}
        </section>
      )}
      <Contact />
    </article>
  );
}

/** More › Settings › Support, and /m/support/<slug> for one guide or article. */
export function Support() {
  const app = useApp();
  const s = useStrings().support;
  const slug = app.route.tab === 'support' ? app.route.sub : undefined;
  if (!slug) return <Hub />;
  const a = articleBySlug(slug);
  if (!a) {
    return (
      <div className="panel stack" style={{ gap: 12 }}>
        <p className="body" style={{ margin: 0 }}>{s.notFound}</p>
        <IonButton fill="outline" onClick={() => app.go('support')}>{s.back}</IonButton>
      </div>
    );
  }
  return <ArticleView a={a} />;
}
