import {
  IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonIcon, IonItem, IonLabel, IonList, IonNote, IonSelect, IonSelectOption,
} from '@ionic/react';
import { bookmarkOutline, refreshOutline, shuffleOutline } from 'ionicons/icons';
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
import { synthesizeReading } from '../engine/tarotSynthesis';
import css from './screens.module.css';
import t from './tarot.module.css';

type Screen = 'deck' | 'reading' | 'draw' | 'result';
const SHUFFLE_MS = 1700;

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

  const deck = DECKS.find(d => d.id === deckId) ?? DECKS[0];
  const spread = SPREADS_IN.find(r => r.id === spreadId) ?? null;
  // The pages use the app's theme; each deck's colours appear only in its artwork
  // (deck previews, the shuffle and the card faces).
  const deckVars = { '--t-panel': deck.panel, '--t-accent': deck.accent } as CSSProperties;

  const selectSpread = (id: string) => {
    const sp = SPREADS_IN.find(r => r.id === id)!;
    setSpreadId(id); setDrawn([]); setScreen('draw');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setDrawn(drawSpread(CARDS, sp.positions)); setScreen('result'); void tap(); }, SHUFFLE_MS);
  };
  const restart = () => { clearTimeout(timer.current); setScreen('deck'); setDeckId(null); setSpreadId(null); setDrawn([]); };

  const save = () => {
    if (!spread) return;
    const rec = recordDraw(drawn, CARDS.length, null, SPREADS.find(r => r.id === spread.id)!.positions);
    const body = drawn.map(d => `${d.position} — ${d.card.name} (${d.reversed ? strings.common.reversed : strings.common.upright}): ${d.reversed ? d.card.reversed : d.card.upright}`).join('\n')
      + `\n\n${synthesizeReading(drawn, spread.id, synthesis).join('\n\n')}`;
    app.addJournal('Tarot', `${spread.name} · ${deck.name}`, body, { recordIds: [rec.record.id], evidence: rec.evidence });
  };

  const head = (eyebrow: string, title: string, lead?: string) => (
    <div className={css.pageHead}>
      <div className="eyebrow">{eyebrow}</div>
      <h1 className="h1">{title}</h1>
      {lead && <p className="body" style={{ maxWidth: 640 }}>{lead}</p>}
    </div>
  );

  return (
    <div className="screen fade-up">
      {screen === 'deck' && (
        <>
          {head(s.nav, s.chooseTitle, s.chooseLead)}
          <div className={t.deckGrid}>
            {DECKS.map(deck => ({ ...deck, back: deckBack(deck.id) })).map(d => (
              <IonCard key={d.id} button className={t.deckCard} onClick={() => { setDeckId(d.id); setScreen('reading'); }}>
                <div className={t.deckArt} style={d.back ? undefined : { background: d.panel }} aria-hidden="true">
                  {d.back
                    ? <img src={d.back} alt="" className={t.deckBack} />
                    : <div className={t.deckSymbol} style={{ borderColor: d.accent }}><div style={{ borderColor: d.accent }} /></div>}
                </div>
                <IonCardContent className={t.deckText}>
                  <h2 className={t.deckName}>{d.name}</h2>
                  <p className="small" style={{ margin: 0 }}>{d.tagline}</p>
                </IonCardContent>
              </IonCard>
            ))}
          </div>
        </>
      )}

      {screen !== 'deck' && (
        // Every deck holds the same 78 cards, so a new deck keeps the cards already drawn and only changes their art.
        <nav className={css.selectors} aria-label={s.nav}>
          <IonSelect className={css.selector} label={s.deckLabel} labelPlacement="stacked" interface="action-sheet"
            value={deck.id} onIonChange={e => setDeckId(String(e.detail.value))}>
            {DECKS.map(d => <IonSelectOption key={d.id} value={d.id}>{d.name}</IonSelectOption>)}
          </IonSelect>
          {spread && screen !== 'reading' && (
            <IonSelect className={css.selector} label={s.readingLabel} labelPlacement="stacked" interface="action-sheet"
              value={spread.id} onIonChange={e => { if (e.detail.value !== spread.id) selectSpread(String(e.detail.value)); }}>
              {SPREADS_IN.map(r => <IonSelectOption key={r.id} value={r.id}>{r.name}</IonSelectOption>)}
            </IonSelect>
          )}
          <IonButton className={t.restart} fill="clear" size="small" aria-label={s.startOver} title={s.startOver} onClick={restart}>
            <IonIcon aria-hidden="true" slot="icon-only" icon={refreshOutline} />
          </IonButton>
        </nav>
      )}

      {screen === 'reading' && (
        <>
          {head(fill(s.deckSelected, { name: deck.name }), s.depthTitle, s.depthLead)}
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
                  </IonNote>
                </IonItem>
              ))}
            </IonList>
          </IonCard>
        </>
      )}

      {screen === 'draw' && spread && (
        <div className="stack" style={{ gap: 24 }} role="status">
          {head(spread.name, fill(s.shuffling, { name: deck.name }))}
          <div className={t.shuffle} style={deckVars} aria-hidden="true">
            <div className={t.shuffleCard} style={{ animation: 'shuffleA 1.4s ease-in-out infinite' }} />
            <div className={t.shuffleCard} style={{ animation: 'shuffleB 1.4s ease-in-out infinite', animationDelay: '0.15s' }} />
            <div className={t.shuffleCard} style={{ animation: 'shuffleC 1.6s ease-in-out infinite', animationDelay: '0.3s' }} />
          </div>
        </div>
      )}

      {screen === 'result' && spread && (
        <>
          {head(`${spread.name} · ${deck.name}`, s.yourReading)}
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
          <IonCard>
            <IonCardHeader><IonCardSubtitle className="eyebrow">{s.whatItMeans}</IonCardSubtitle></IonCardHeader>
            <IonCardContent className="stack" style={{ gap: 16 }}>
              {drawn.map(d => (
                <div key={d.position} className={t.meaning}>
                  <div className={t.meaningHead}>{d.position} — {d.card.name} ({d.reversed ? strings.common.reversed : strings.common.upright})</div>
                  <p className="body">{d.reversed ? d.card.reversed : d.card.upright}</p>
                </div>
              ))}
            </IonCardContent>
          </IonCard>
          <IonCard>
            <IonCardHeader><IonCardSubtitle className="eyebrow">{s.together}</IonCardSubtitle></IonCardHeader>
            <IonCardContent className="stack" style={{ gap: 14 }}>
              {synthesizeReading(drawn, spread.id, synthesis).map((para, i) => (
                <p key={i} className="body" style={{ lineHeight: 1.75, margin: 0, whiteSpace: 'pre-line' }}>{para}</p>
              ))}
            </IonCardContent>
          </IonCard>
          <div className={t.actions}>
            <IonButton expand="block" onClick={() => selectSpread(spread.id)}>
              <IonIcon aria-hidden="true" slot="start" icon={shuffleOutline} />{s.drawAgain}
            </IonButton>
            <IonButton expand="block" fill="outline" onClick={save}>
              <IonIcon aria-hidden="true" slot="start" icon={bookmarkOutline} />{strings.common.saveToJournal}
            </IonButton>
          </div>
        </>
      )}

      <IonNote className="note" style={{ display: 'block' }}>{s.disclaimer}</IonNote>
    </div>
  );
}
