import { IonButton, IonCard, IonCardContent, IonSelect, IonSelectOption } from '@ionic/react';
import { albumsOutline, documentTextOutline, moonOutline, sunnyOutline } from 'ionicons/icons';
import { SIGNS } from '../engine/atlas';
import { PageTitle, Section } from '../ui/SectionHead';
import { sectionCss as sc } from '../ui/sectionCss';
import { drawCards, horoscope } from '../engine/atlas';
import { cardsIn } from '../engine/localize';
import { fill, useContent, useStrings } from '../i18n';
import { useApp, type TodaySection } from '../state/store';
import { CardFace, deckArt } from '../ui/components';
import { SaveToJournalButton } from '../ui/SaveToJournalButton';
import { NeedsChart } from '../ui/NeedsChart';
import { EnergyCalendar, TraditionCards } from './Energy';
import { PersonalYearCard } from '../ui/PersonalYearCard';
import css from './screens.module.css';
import tcss from './today.module.css';
import { composeJournal } from '../state/journalFormat';
import { IntentionActions, IntentionsToday } from '../ui/Intentions';
import { LuckyNumbers } from '../ui/LuckyNumbers';
import { MoonToday } from '../ui/MoonCycle';
import { useOpenReport, useTodayModel, type TodayModel } from './todayModel';


/** The day's horoscope for the member's Sun sign. */
export function DayHoroscope({ m }: { m: TodayModel }) {
  const app = useApp();
  const s = useStrings();
  const t = s.today;
  return (
    <Section icon={sunnyOutline} title={fill(t.dayKicker, { sign: m.chart.sun.sign.name })}>
      <IonCard>
        <IonCardContent className="stack" style={{ gap: 12 }}>
          <div className={tcss.signRow}>
            <span className={tcss.signRing} aria-hidden="true">{SIGNS[m.chart.sun.signIdx].glyph}</span>
            <p className={sc.text}>{m.home.overview}</p>
          </div>
          <p className={sc.text}><strong style={{ color: 'var(--ink)' }}>{t.love} · </strong>{m.home.love}</p>
          <IonButton expand="block" className={sc.cta} onClick={() => { app.setUi({ period: 'daily', horoSign: null }); app.go('stars', 'horoscope'); }}>
            {t.fullHoroscope}
          </IonButton>
          {!app.viewing && <IntentionActions reading={m.horoRef} />}
        </IonCardContent>
      </IonCard>
    </Section>
  );
}

/** The card of the day, with its meaning, a journal save and intention links. */
export function CardOfDay({ m }: { m: TodayModel }) {
  const app = useApp();
  const s = useStrings();
  const t = s.today;
  const { cd, cod, draw } = m;
  return (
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
          <SaveToJournalButton type={'Card of the day'} title={`${cod.name} · ${cod.orientation}`} body={composeJournal([{ heading: s.tarot.whatItMeans, text: cod.meaning }])} refs={{ recordIds: [draw.record.id], evidence: draw.evidence }} />
          {!app.viewing && <IntentionActions reading={m.codRef} />}
        </IonCardContent>
      </IonCard>
    </Section>
  );
}

/** The Atlas Report: opens it for members, the paywall for everyone else. */
export function ReportCta() {
  const app = useApp();
  const t = useStrings().today;
  const openReport = useOpenReport();
  return (
    <Section icon={documentTextOutline} tone="violet" title={app.premium ? t.reportKicker : t.reportLocked}>
      <IonCard className={tcss.reportCta}>
        <IonCardContent className="stack" style={{ gap: 12 }}>
          <h3 className={sc.cardTitle}>{t.reportTitle}</h3>
          <p className={sc.text}>{t.reportSub}</p>
          <IonButton expand="block" className={sc.cta} onClick={openReport}>{app.premium ? t.readReport : t.unlock}</IonButton>
        </IonCardContent>
      </IonCard>
    </Section>
  );
}

export function Today() {
  const app = useApp();
  const s = useStrings();
  const t = s.today;
  const m = useTodayModel();
  const sec = app.ui.todaySection;
  const show = (k: TodaySection) => sec === 'all' || sec === k;

  return (
    <div className="screen fade-up" style={{ gap: 18 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">{m.dateLabel}</div>
        <PageTitle icon={m.hour < 18 ? sunnyOutline : moonOutline} tone={m.hour < 18 ? 'amber' : 'violet'} title={m.greeting} />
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

      {sec === 'all' && <PersonalYearCard />}
      {sec === 'all' && <TraditionCards />}
      {show('energy') && <EnergyCalendar />}

      <div className={sec === 'all' ? 'grid-auto' : 'stack'} style={sec === 'all' ? undefined : { gap: 18, maxWidth: 760 }}>
        {show('horoscope') && <DayHoroscope m={m} />}
        {show('card') && <CardOfDay m={m} />}
        {sec === 'all' && <LuckyNumbers />}
      </div>

      {sec === 'all' && <MoonToday />}
      {sec === 'all' && !app.viewing && <IntentionsToday candidates={m.candidates} />}
      {sec === 'all' && <ReportCta />}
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
