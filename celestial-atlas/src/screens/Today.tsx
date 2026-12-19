import { IonButton, IonCard, IonCardContent, IonSelect, IonSelectOption } from '@ionic/react';
import { albumsOutline, documentTextOutline, moonOutline, sunnyOutline } from 'ionicons/icons';
import { SIGNS } from '../engine/atlas';
import { PageTitle, Section } from '../ui/SectionHead';
import { sectionCss as sc } from '../ui/sectionCss';
import { drawCards, horoscope, recordDraw, report } from '../engine/atlas';
import { cardsIn } from '../engine/localize';
import { fill, useContent, useStrings } from '../i18n';
import { useApp, type TodaySection } from '../state/store';
import { CardFace, deckArt } from '../ui/components';
import { SaveToJournalButton } from '../ui/SaveToJournalButton';
import { NeedsChart } from '../ui/NeedsChart';
import { EnergyCalendar, TraditionCards } from './Energy';
import css from './screens.module.css';
import tcss from './today.module.css';
import { composeJournal } from '../state/journalFormat';
import { IntentionActions, IntentionsToday } from '../ui/Intentions';
import { MoonToday } from '../ui/MoonCycle';
import { refThemes, todayIso, type Candidate, type ReadingRef } from '../state/intentions';

/** Opens the Atlas Report for members; shows the paywall otherwise. */
export function useOpenReport() {
  const app = useApp();
  const s = useStrings();
  const c = useContent();
  return () => {
    if (!app.premium) return app.openPaywall();
    // The report draws on name numbers; legacy profiles may not have the full birth name yet.
    if (!app.chartProfile?.name.trim()) { app.showToast(s.report.needsName); app.go('profile', 'settings'); return; }
    const d = app.derived!;
    app.openReport(report(app.chartProfile!, d.chart, d.nums, d.sky, cardsIn(c), app.now, c));
  };
}

export function Today() {
  const app = useApp();
  const s = useStrings();
  const c = useContent();
  const t = s.today;
  const openReport = useOpenReport();
  const p = app.chartProfile!, { chart, sky } = app.derived!, now = app.now;
  const first = p.name.split(' ')[0] || '';
  const home = horoscope(chart.sun.signIdx, 'daily', now, sky.moon.signIdx, c);
  const hour = now.getHours();
  const greeting = fill(hour < 12 ? t.morning : hour < 18 ? t.afternoon : t.evening, { name: first }).replace(/,\s*\./, '.');

  const seed = `${p.name}|${now.toDateString()}|cod`;
  const cards = cardsIn(c);
  const drawn = drawCards(cards, seed, 1);
  const cd = drawn[0];
  const draw = recordDraw(drawn, cards.length, seed, ['Card of the day']);
  const cod = {
    name: cd.card.name, orientation: cd.reversed ? s.common.reversed : s.common.upright,
    meaning: cd.reversed ? cd.card.reversed : cd.card.upright,
  };

  const sec = app.ui.todaySection;
  const show = (k: TodaySection) => sec === 'all' || sec === k;

  // Today's readings, as references an intention can connect to.
  const day = todayIso(now);
  const horoRef: ReadingRef = { kind: 'horoscope', sign: chart.sun.signIdx, period: 'daily', date: day };
  const codRef: ReadingRef = { kind: 'card_of_day', card: cd.card.id, reversed: cd.reversed, date: day };
  const todayRefs: ReadingRef[] = [
    horoRef, codRef, { kind: 'numerology', number: 'personalDay', value: app.derived!.nums.personalDay, date: day },
    ...(sky.phaseIdx % 2 === 0 ? [{ kind: 'lunation' as const, phase: sky.phaseIdx as 0 | 2 | 4 | 6, sign: sky.moon.signIdx, date: day }] : []),
  ];
  const candidates: Candidate[] = todayRefs.map(ref => ({ ref, themes: refThemes(ref) }));

  return (
    <div className="screen fade-up" style={{ gap: 18 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">{now.toLocaleDateString(c.locale, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <PageTitle icon={hour < 18 ? sunnyOutline : moonOutline} tone={hour < 18 ? 'amber' : 'violet'} title={greeting} />
      </div>

      <nav className={css.selectors} aria-label={t.sections}>
        <IonSelect className={css.selector} label={s.stars.sectionLabel} labelPlacement="stacked" interface="action-sheet"
          value={sec} onIonChange={e => app.setUi({ todaySection: e.detail.value as TodaySection })}>
          <IonSelectOption value="all">{t.all}</IonSelectOption>
          <IonSelectOption value="energy">{s.energy.title}</IonSelectOption>
          <IonSelectOption value="horoscope">{s.stars.horoscope}</IonSelectOption>
          <IonSelectOption value="card">{t.cardKicker}</IonSelectOption>
        </IonSelect>
      </nav>

      {sec === 'all' && <TraditionCards />}
      {show('energy') && <EnergyCalendar />}

      <div className={sec === 'all' ? 'grid-auto' : 'stack'} style={sec === 'all' ? undefined : { gap: 18, maxWidth: 760 }}>
        {show('horoscope') && (
        <Section icon={sunnyOutline} title={fill(t.dayKicker, { sign: chart.sun.sign.name })}>
          <IonCard>
            <IonCardContent className="stack" style={{ gap: 12 }}>
              <div className={tcss.signRow}>
                <span className={tcss.signRing} aria-hidden="true">{SIGNS[chart.sun.signIdx].glyph}</span>
                <p className={sc.text}>{home.overview}</p>
              </div>
              <p className={sc.text}><strong style={{ color: 'var(--ink)' }}>{t.love} · </strong>{home.love}</p>
              <IonButton expand="block" className={sc.cta} onClick={() => { app.setUi({ period: 'daily', horoSign: null }); app.go('stars', 'horoscope'); }}>
                {t.fullHoroscope}
              </IonButton>
              {!app.viewing && <IntentionActions reading={horoRef} />}
            </IonCardContent>
          </IonCard>
        </Section>
        )}

        {show('card') && (
        <Section icon={albumsOutline} tone="violet" title={t.cardKicker}>
          <IonCard data-evidence={draw.evidenceIds[0]}>
            <IonCardContent className="stack" style={{ gap: 12 }}>
              <div className={tcss.row} style={{ alignItems: 'flex-start' }}>
                <CardFace card={cd.card} accent="#c9a35a" panel="var(--bg-chip)" art={deckArt('traditional', cd.card)} reversed={cd.reversed} width={96} compact />
                <div className="stack" style={{ gap: 6, minWidth: 0 }}>
                  <h3 className={sc.cardTitle}>{cod.name}</h3>
                  <div className={tcss.orient}>{cod.orientation}</div>
                  <p className={sc.text}>{cod.meaning}</p>
                </div>
              </div>
              <IonButton expand="block" className={sc.cta} onClick={() => app.go('tarot')}>{t.fullTarot}</IonButton>
              <SaveToJournalButton onClick={() => app.addJournal('Card of the day', `${cod.name} · ${cod.orientation}`, composeJournal([{ heading: s.tarot.whatItMeans, text: cod.meaning }]), { recordIds: [draw.record.id], evidence: draw.evidence })} />
              {!app.viewing && <IntentionActions reading={codRef} />}
            </IonCardContent>
          </IonCard>
        </Section>
        )}
      </div>

      {sec === 'all' && <MoonToday />}
      {sec === 'all' && !app.viewing && <IntentionsToday candidates={candidates} />}

      {sec === 'all' && (
      <Section icon={documentTextOutline} tone="violet" title={app.premium ? t.reportKicker : t.reportLocked}>
        <IonCard className={tcss.reportCta}>
          <IonCardContent className="stack" style={{ gap: 12 }}>
            <h3 className={sc.cardTitle}>{t.reportTitle}</h3>
            <p className={sc.text}>{t.reportSub}</p>
            <IonButton expand="block" className={sc.cta} onClick={openReport}>{app.premium ? t.readReport : t.unlock}</IonButton>
          </IonCardContent>
        </IonCard>
      </Section>
      )}
    </div>
  );
}

/** Today without a birth chart: the day's horoscope for a chosen sign, the Moon and a card of the day. */
export function GuestToday() {
  const app = useApp();
  const s = useStrings();
  const c = useContent();
  const t = s.today, g = s.guest;
  const now = app.now, sky = app.sky;
  const sign = app.ui.horoSign ?? app.ownSign;
  const home = horoscope(sign, 'daily', now, sky.moon.signIdx, c);
  const hour = now.getHours();
  const greeting = hour < 12 ? g.morning : hour < 18 ? g.afternoon : g.evening;
  // Everyone without a chart draws the same card on a given day.
  const cards = cardsIn(c);
  const cd = drawCards(cards, `guest|${now.toDateString()}|cod`, 1)[0];

  return (
    <div className="screen fade-up" style={{ gap: 18 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">{now.toLocaleDateString(c.locale, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <PageTitle icon={hour < 18 ? sunnyOutline : moonOutline} tone={hour < 18 ? 'amber' : 'violet'} title={greeting} />
      </div>

      <TraditionCards />
      <EnergyCalendar />
      <NeedsChart title={t.bigThree} copy={g.big3Copy} />

      <div className="grid-auto">
        <Section glyph={SIGNS[sign].glyph} title={g.horoscopeKicker}>
          <IonCard>
            <IonCardContent className="stack" style={{ gap: 12 }}>
              <IonSelect className={css.selector} label={s.stars.sign} labelPlacement="stacked" interface="action-sheet"
                value={sign} selectedText={c.signs[sign].name} onIonChange={e => app.setUi({ horoSign: Number(e.detail.value) })}>
                {c.signs.map((z, i) => <IonSelectOption key={i} value={i}>{z.name}</IonSelectOption>)}
              </IonSelect>
              <p className={sc.text}>{home.overview}</p>
              <p className={sc.text}><strong style={{ color: 'var(--ink)' }}>{t.love} · </strong>{home.love}</p>
              <IonButton expand="block" className={sc.cta} onClick={() => { app.setUi({ period: 'daily', horoSign: sign }); app.go('stars', 'horoscope'); }}>
                {t.fullHoroscope}
              </IonButton>
            </IonCardContent>
          </IonCard>
        </Section>

        <Section icon={albumsOutline} tone="violet" title={t.cardKicker}>
          <IonCard>
            <IonCardContent className="stack" style={{ gap: 12 }}>
              <div className={tcss.row} style={{ alignItems: 'flex-start' }}>
                <CardFace card={cd.card} accent="#c9a35a" panel="var(--bg-chip)" art={deckArt('traditional', cd.card)} reversed={cd.reversed} width={96} compact />
                <div className="stack" style={{ gap: 6, minWidth: 0 }}>
                  <h3 className={sc.cardTitle}>{cd.card.name}</h3>
                  <div className={tcss.orient}>{cd.reversed ? s.common.reversed : s.common.upright}</div>
                  <p className={sc.text}>{cd.reversed ? cd.card.reversed : cd.card.upright}</p>
                </div>
              </div>
              <IonButton expand="block" className={sc.cta} onClick={() => app.go('tarot')}>{t.fullTarot}</IonButton>
            </IonCardContent>
          </IonCard>
        </Section>
      </div>
    </div>
  );
}
