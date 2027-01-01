import {
  IonButton, IonCard, IonCardContent, IonIcon, IonItem, IonLabel, IonList, IonNote, IonSelect, IonSelectOption,
} from '@ionic/react';
import { albumsOutline, bookOutline, lockClosedOutline, refreshOutline, shuffleOutline, sparklesOutline } from 'ionicons/icons';
import { PageTitle, Section } from '../ui/SectionHead';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { recordDraw } from '../engine/atlas';
import { type TarotCard } from '../engine/tarotData';
import { cardsIn, decksIn, spreadsIn, synthesisIn } from '../engine/localize';
import { fill, useContent, useStrings } from '../i18n';
import { tap } from '../platform/native';
import { useApp } from '../state/store';
import { readable } from '../ui/color';
import { CardFace, deckArt, deckBack } from '../ui/components';
import { SPREADS, drawSpread, type DrawnCard } from '../engine/tarotDecks';
import { synthesizeReading, synthesizeSections } from '../engine/tarotSynthesis';
import { composeJournal, type JournalBlock } from '../state/journalFormat';
import { SaveToJournalButton } from '../ui/SaveToJournalButton';
import { IntentionActions } from '../ui/Intentions';
import { todayIso } from '../state/intentions';
import type { DrawCheck } from '../state/tarotLimit';
import { ShareSection } from '../ui/ShareSection';
import { tarotShareUrl } from '../ui/sharePageUrl';
import { renderTarotCard } from '../ui/tarotCard';
import css from './screens.module.css';
import t from './tarot.module.css';

type Screen = 'deck' | 'reading' | 'draw' | 'result';
const SHUFFLE_MS = 1700;
/** Free members read the one-card Daily Draw with the Traditional deck; Atlas+ opens every deck and spread. */
const FREE_DECK = 'traditional';
const FREE_SPREAD = 'daily';

export function Tarot() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.tarot;
  const c = useContent();
  const DECKS = decksIn(c), SPREADS_IN = spreadsIn(c), CARDS = cardsIn(c), synthesis = synthesisIn(c);
  const [screen, setScreen] = useState<Screen>('deck');
  const [deckId, setDeckId] = useState<string | null>(null);
  const [spreadId, setSpreadId] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<DrawnCard<TarotCard>[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const premium = app.premium;
  const deckLocked = (id: string) => !premium && id !== FREE_DECK;
  const spreadLocked = (id: string) => !premium && id !== FREE_SPREAD;

  const deck = DECKS.find(d => d.id === deckId) ?? DECKS[0];
  const spread = SPREADS_IN.find(r => r.id === spreadId) ?? null;
  // The pages use the app's theme; each deck's colours appear only in its artwork
  // (deck previews, the shuffle and the card faces).
  const deckVars = { '--t-panel': deck.panel, '--t-accent': deck.accent } as CSSProperties;

  // Each draw is claimed first: free, one in 12 hours; Atlas+, ten in 24 hours.
  const [limit, setLimit] = useState<DrawCheck | null>(null);
  const claiming = useRef(false);
  const selectSpread = (id: string) => {
    if (spreadLocked(id)) { app.openPaywall(); return; }
    if (claiming.current) return;
    const sp = SPREADS_IN.find(r => r.id === id)!;
    claiming.current = true;
    void app.claimTarotDraw().then(claim => {
      claiming.current = false;
      if (!claim.ok) { setLimit(claim); return; }
      setLimit(null);
      setSpreadId(id); setDrawn([]); setScreen('draw');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const cards = drawSpread(CARDS, sp.positions);
        setDrawn(cards); setScreen('result'); void tap();
        app.recordTarotDraw(cards.map(d => d.card.id));
      }, SHUFFLE_MS);
    });
  };
  const when = (at: number | null) => at === null ? '' : new Intl.DateTimeFormat(app.locale, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(at);
  const limitNotice = limit && (
    <IonCard className={t.limit} role="status">
      <IonCardContent className="stack" style={{ gap: 10 }}>
        <p className="body" style={{ margin: 0 }}>{fill(premium ? s.limitPlus : s.limitFree, { when: when(limit.nextAt) })}</p>
        {!premium && <IonButton size="small" onClick={app.openPaywall}>{strings.stars.seeAtlasPlus}</IonButton>}
      </IonCardContent>
    </IonCard>
  );
  const restart = () => { clearTimeout(timer.current); setLimit(null); setScreen('deck'); setDeckId(null); setSpreadId(null); setDrawn([]); };
  const chooseDeck = (id: string) => {
    if (deckLocked(id)) { app.openPaywall(); return; }
    setDeckId(id); setScreen('reading');
  };
  // If Atlas+ ends while a locked deck or spread is open, show the deck choice again.
  const lockedNow = !premium && ((deckId !== null && deckId !== FREE_DECK) || (spreadId !== null && spreadId !== FREE_SPREAD));
  const view: Screen = lockedNow ? 'deck' : screen;

  /** The journal entry for the current draw. */
  const entry = () => {
    if (!spread) return null;
    const rec = recordDraw(drawn, CARDS.length, null, SPREADS.find(r => r.id === spread.id)!.positions);
    const blocks: JournalBlock[] = [
      { heading: s.whatItMeans, level: 2, text: '' },
      ...drawn.map(d => ({
        heading: `${d.position} — ${d.card.name} (${d.reversed ? strings.common.reversed : strings.common.upright})`,
        level: 3 as const, text: d.reversed ? d.card.reversed : d.card.upright,
      })),
      { heading: s.together, level: 2, text: '' },
      ...synthesizeSections(drawn, spread.id, synthesis).map(x => ({ heading: x.head, level: 3 as const, text: x.text })),
    ];
    return { title: `${spread.name} · ${deck.name}`, body: composeJournal(blocks), refs: { recordIds: [rec.record.id], evidence: rec.evidence } };
  };
  const journalEntry = view === 'result' ? entry() : null;

  const head = (eyebrow: string, title: string, lead?: string) => (
    <div className={css.pageHead}>
      <div className="eyebrow">{eyebrow}</div>
      <PageTitle icon={albumsOutline} tone="violet" title={title} />
      {lead && <p className="body" style={{ maxWidth: 640 }}>{lead}</p>}
    </div>
  );

  return (
    <div className="screen fade-up">
      {view === 'deck' && (
        <>
          {head(s.nav, s.chooseTitle, s.chooseLead)}
          <AskCard />
          {!premium && <p className="small" style={{ margin: 0, color: 'var(--gold-bright)' }}>{fill(s.freeNote, { spread: SPREADS_IN.find(r => r.id === FREE_SPREAD)?.name ?? '', deck: DECKS.find(d => d.id === FREE_DECK)?.name ?? '' })}</p>}
          <div className={t.deckGrid}>
            {DECKS.map(deck => ({ ...deck, back: deckBack(deck.id) })).map(d => (
              <IonCard key={d.id} button className={t.deckCard} onClick={() => chooseDeck(d.id)}>
                <div className={t.deckArt} style={d.back ? undefined : { background: d.panel }} aria-hidden="true">
                  {d.back
                    ? <img src={d.back} alt="" className={t.deckBack} />
                    : <div className={t.deckSymbol} style={{ borderColor: d.accent }}><div style={{ borderColor: d.accent }} /></div>}
                </div>
                <IonCardContent className={t.deckText}>
                  <h2 className={t.deckName}>{d.name}</h2>
                  <p className="small" style={{ margin: 0 }}>{d.tagline}</p>
                  {deckLocked(d.id) && <LockNote label={s.lockedSpread} />}
                </IonCardContent>
              </IonCard>
            ))}
          </div>
        </>
      )}

      {view !== 'deck' && (
        // Every deck holds the same 78 cards, so a new deck keeps the cards already drawn and only changes their art.
        <nav className={spread && view !== 'reading' ? `${css.selectors} ${css.three} ${css.trailing}` : css.selectors} aria-label={s.nav}>
          <IonSelect className={css.selector} label={s.deckLabel} labelPlacement="stacked" interface="action-sheet"
            value={deck.id} onIonChange={e => setDeckId(String(e.detail.value))}>
            {DECKS.map(d => <IonSelectOption key={d.id} value={d.id} disabled={deckLocked(d.id)}>{deckLocked(d.id) ? `${d.name} · ${s.lockedSpread}` : d.name}</IonSelectOption>)}
          </IonSelect>
          {spread && view !== 'reading' && (
            <IonSelect className={css.selector} label={s.readingLabel} labelPlacement="stacked" interface="action-sheet"
              value={spread.id} onIonChange={e => { if (e.detail.value !== spread.id) selectSpread(String(e.detail.value)); }}>
              {SPREADS_IN.map(r => <IonSelectOption key={r.id} value={r.id} disabled={spreadLocked(r.id)}>{spreadLocked(r.id) ? `${r.name} · ${s.lockedSpread}` : r.name}</IonSelectOption>)}
            </IonSelect>
          )}
          <IonButton className={t.restart} fill="clear" size="small" aria-label={s.startOver} title={s.startOver} onClick={restart}>
            <IonIcon aria-hidden="true" slot="icon-only" icon={refreshOutline} />
          </IonButton>
        </nav>
      )}

      {view === 'reading' && (
        <>
          {head(fill(s.deckSelected, { name: deck.name }), s.depthTitle, s.depthLead)}
          {limitNotice}
          <IonCard>
            <IonList lines="full">
              {SPREADS_IN.map(r => (
                <IonItem key={r.id} button detail onClick={() => selectSpread(r.id)}>
                  <IonLabel className="ion-text-wrap">
                    <h2 className={t.spreadName}>{r.name}</h2>
                    <p>{r.blurb}</p>
                  </IonLabel>
                  <IonNote slot="end" className={t.countNote}>
                    <span className={t.count}>{r.count}</span>
                    <span className={t.countLabel}>{fill(s.cards, { time: r.time })}</span>
                    {spreadLocked(r.id) && <LockNote label={s.lockedSpread} />}
                  </IonNote>
                </IonItem>
              ))}
            </IonList>
          </IonCard>
        </>
      )}

      {view === 'draw' && spread && (
        <div className="stack" style={{ gap: 24 }} role="status">
          {head(spread.name, fill(s.shuffling, { name: deck.name }))}
          <div className={t.shuffle} style={deckVars} aria-hidden="true">
            <div className={t.shuffleCard} style={{ animation: 'shuffleA 1.4s ease-in-out infinite' }} />
            <div className={t.shuffleCard} style={{ animation: 'shuffleB 1.4s ease-in-out infinite', animationDelay: '0.15s' }} />
            <div className={t.shuffleCard} style={{ animation: 'shuffleC 1.6s ease-in-out infinite', animationDelay: '0.3s' }} />
          </div>
        </div>
      )}

      {view === 'result' && spread && (
        <>
          <div style={{ position: 'relative' }}>
            {head(`${spread.name} · ${deck.name}`, s.yourReading)}
            <TarotShare drawn={drawn} spread={spread} deck={deck} />
          </div>
          <div className={t.spreadGrid}>
            {drawn.map(d => (
              <div key={d.position} className={t.slot}>
                <div className={t.position}>{d.position}</div>
                <CardFace card={d.card} accent={deck.accent} accentText={readable(deck.accent, deck.panel)} panel={deck.panel} reversed={d.reversed} width={136}
                  art={deckArt(deck.id, d.card)} />
                <div className={t.cardName}>{d.card.name}</div>
                <div className={t.orientation}>{d.reversed ? strings.common.reversed : strings.common.upright}</div>
              </div>
            ))}
          </div>
          <Section icon={bookOutline} title={s.whatItMeans}>
          <IonCard>
            <IonCardContent className="stack" style={{ gap: 16 }}>
              {drawn.map(d => (
                <div key={d.position} className={t.meaning}>
                  <div className={t.meaningHead}>{d.position} — {d.card.name} ({d.reversed ? strings.common.reversed : strings.common.upright})</div>
                  <p className="body">{d.reversed ? d.card.reversed : d.card.upright}</p>
                </div>
              ))}
            </IonCardContent>
          </IonCard>
          </Section>
          <Section icon={sparklesOutline} tone="violet" title={s.together}>
          <IonCard>
            <IonCardContent className="stack" style={{ gap: 14 }}>
              {synthesizeReading(drawn, spread.id, synthesis).map((para, i) => (
                <p key={i} className="body" style={{ lineHeight: 1.75, margin: 0, whiteSpace: 'pre-line' }}>{para}</p>
              ))}
            </IonCardContent>
          </IonCard>
          </Section>
          {limitNotice}
          <div className={t.actions}>
            <IonButton expand="block" onClick={() => selectSpread(spread.id)}>
              <IonIcon aria-hidden="true" slot="start" icon={shuffleOutline} />{s.drawAgain}
            </IonButton>
            {journalEntry && <SaveToJournalButton type="Tarot" {...journalEntry} />}
          </div>
          {!app.viewing && deckId && (
            <IntentionActions reading={{ kind: 'tarot', cards: drawn.map(d => ({ id: d.card.id, reversed: d.reversed })), spread: spread.id, deck: deckId, date: todayIso(app.now) }} />
          )}
        </>
      )}

    </div>
  );
}

/** The way into Ask the Atlas, above the decks. */
function AskCard() {
  const app = useApp();
  const s = useStrings().ask;
  return (
    <IonCard button className={t.askCard} onClick={() => app.go('ask')} data-testid="ask-card">
      <IonCardContent className={t.askRow}>
        <svg viewBox="0 0 64 64" className={t.askOrb} aria-hidden="true">
          <defs>
            <radialGradient id="ask-orb" cx=".35" cy=".28" r=".85"><stop offset="0" stopColor="#8a5fd0" /><stop offset=".55" stopColor="#3a1c60" /><stop offset="1" stopColor="#12081f" /></radialGradient>
            <linearGradient id="ask-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe7a6" /><stop offset=".5" stopColor="#c8912f" /><stop offset="1" stopColor="#f2cc70" /></linearGradient>
          </defs>
          <circle cx="32" cy="32" r="31" fill="url(#ask-orb)" />
          <circle cx="32" cy="32" r="22" fill="#150a2b" stroke="url(#ask-ring)" strokeWidth="4" />
          <path d="M32 17.5 45 40H19Z" fill="#6a3fb0" stroke="#e9c46a" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
        <div>
          <h2 className={t.deckName}>{s.name}</h2>
          <p className="small" style={{ margin: 0 }}>{s.lead}</p>
        </div>
      </IonCardContent>
    </IonCard>
  );
}

/** "Atlas+" with a lock, on decks and spreads a free member cannot open. */
function LockNote({ label }: { label: string }) {
  return (
    <span className={t.lockNote}>
      <IonIcon aria-hidden="true" icon={lockClosedOutline} />{label}
    </span>
  );
}

/** Sharing for a tarot reading: a card with the drawn cards and the whole reading, network buttons and a link preview. */
function TarotShare({ drawn, spread, deck }: {
  drawn: DrawnCard<TarotCard>[]; spread: { id: string; name: string }; deck: { id: string; name: string; accent: string; panel: string };
}) {
  const app = useApp();
  const strings = useStrings();
  const t = strings.shareTarot;
  const together = synthesizeReading(drawn, spread.id, synthesisIn(useContent()));
  const orientation = (d: DrawnCard<TarotCard>) => (d.reversed ? strings.common.reversed : strings.common.upright);
  const cards = drawn.map(d => ({ id: d.card.id, reversed: d.reversed }));
  return (
    <ShareSection
      testId="tarot-share"
      placement="corner"
      card={() => renderTarotCard({
        eyebrow: `${t.eyebrow} · ${deck.name}`, spread: spread.name, accent: deck.accent, panel: deck.panel,
        cards: drawn.map(d => ({ line: `${d.position} — ${d.card.name} (${orientation(d)})`, art: deckArt(deck.id, d.card), reversed: d.reversed })),
        cardsHeading: t.cards, togetherHeading: strings.tarot.together, together,
      })}
      filename={`celestial-atlas-tarot-${spread.id}.png`}
      text={fill(t.text, { spread: spread.name })}
      title={fill(t.title, { spread: spread.name })}
      url={tarotShareUrl(spread.id, deck.id, cards, app.locale)}
      summary={together[0] ?? ''}
      tags={['tarot', spread.name, 'CelestialAtlas']}
      portraitImage={tarotShareUrl(spread.id, deck.id, cards, app.locale, 'portrait')}
      toasts={{ saved: t.saved, copied: t.copied, failed: t.failed }}
    />
  );
}
