import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonSelect, IonSelectOption } from '@ionic/react';
import { drawCards, horoscope, recordDraw, report } from '../engine/atlas';
import { cardsIn } from '../engine/localize';
import { fill, useContent, useStrings } from '../i18n';
import { useApp, type TodaySection } from '../state/store';
import { CardFace, MoonDisc, deckArt } from '../ui/components';
import { SaveToJournalButton } from '../ui/SaveToJournalButton';
import { NeedsChart } from '../ui/NeedsChart';
import css from './screens.module.css';
import tcss from './today.module.css';
import { composeJournal } from '../state/journalFormat';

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
  const p = app.chartProfile!, { chart, nums, sky } = app.derived!, now = app.now;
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

  const big3 = [
    { label: t.sun, glyph: chart.sun.sign.glyph, name: chart.sun.sign.name, ev: chart.sun.evidenceId },
    chart.moon.uncertain
      ? { label: t.moon, glyph: '?', name: fill(t.or, { a: chart.moon.possibleSigns[0].name, b: chart.moon.possibleSigns[chart.moon.possibleSigns.length - 1].name }), ev: chart.moon.evidenceId }
      : { label: t.moon, glyph: chart.moon.sign.glyph, name: chart.moon.sign.name, ev: chart.moon.evidenceId },
    chart.rising
      ? { label: t.rising, glyph: chart.rising.sign.glyph, name: chart.rising.sign.name, ev: chart.rising.evidenceId }
      : { label: t.rising, glyph: '?', name: t.addBirthTime, ev: undefined },
  ];
  const pct = Math.round(sky.illum * 100);
  const sec = app.ui.todaySection;
  const show = (k: TodaySection) => sec === 'all' || sec === k;

  return (
    <div className="screen fade-up" style={{ gap: 18 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">{now.toLocaleDateString(c.locale, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <h1 className="display" style={{ fontSize: 40, lineHeight: 1.08 }}>{greeting}</h1>
      </div>

      <nav className={css.selectors} aria-label={t.sections}>
        <IonSelect className={css.selector} label={s.stars.sectionLabel} labelPlacement="stacked" interface="action-sheet"
          value={sec} onIonChange={e => app.setUi({ todaySection: e.detail.value as TodaySection })}>
          <IonSelectOption value="all">{t.all}</IonSelectOption>
          <IonSelectOption value="horoscope">{s.stars.horoscope}</IonSelectOption>
          <IonSelectOption value="moon">{t.moon}</IonSelectOption>
          <IonSelectOption value="numbers">{s.tabs.numbers}</IonSelectOption>
          <IonSelectOption value="card">{t.cardKicker}</IonSelectOption>
        </IonSelect>
      </nav>

      {sec === 'all' && (
      <IonCard className={tcss.big3} aria-label={t.bigThree}>
        {big3.map(b => (
          <div key={b.label} className={tcss.big3Cell} data-evidence={b.ev}>
            <div className={tcss.big3Label}>{b.label}</div>
            <div className={`glyph ${tcss.big3Glyph}`} aria-hidden="true">{b.glyph}</div>
            <div className="serif" style={{ fontSize: 19, fontWeight: 600 }}>{b.name}</div>
          </div>
        ))}
      </IonCard>
      )}

      <div className={sec === 'all' ? 'grid-auto' : 'stack'} style={sec === 'all' ? undefined : { gap: 18, maxWidth: 760 }}>
        {show('horoscope') && (
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle className="eyebrow">{fill(t.dayKicker, { sign: chart.sun.sign.name })}</IonCardSubtitle>
          </IonCardHeader>
          <IonCardContent className="stack" style={{ gap: 12 }}>
            <p className="lead">{home.overview}</p>
            <p className="body"><strong style={{ color: 'var(--ink)' }}>{t.love} · </strong>{home.love}</p>
            <IonButton fill="clear" className="link-button" onClick={() => { app.setUi({ period: 'daily', horoSign: null }); app.go('stars', 'horoscope'); }}>
              {t.fullHoroscope} →
            </IonButton>
          </IonCardContent>
        </IonCard>
        )}

        {show('moon') && (
        <IonCard button onClick={() => app.go('stars', 'transits')} data-evidence={sky.phaseEvidenceId}>
          <IonCardContent className={tcss.row}>
            <MoonDisc size={96} illum={sky.illum} waxing={sky.waxing} label={fill(t.moonLabel, { phase: sky.phase, percent: pct })} />
            <div className="stack" style={{ gap: 6 }}>
              <div className="eyebrow">{t.moonKicker}</div>
              <div className="serif" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.1, color: 'var(--ink)' }}>{sky.phase}</div>
              <div className="small">{fill(t.moonLit, { percent: pct, sign: sky.moon.sign.name })}</div>
              <div className="body" style={{ fontSize: 14 }}>{sky.phaseText}</div>
            </div>
          </IonCardContent>
        </IonCard>
        )}

        {show('numbers') && (
        <IonCard button onClick={() => app.go('numbers', 'cycles')}>
          <IonCardHeader>
            <IonCardSubtitle className="eyebrow">{t.numbersKicker}</IonCardSubtitle>
          </IonCardHeader>
          <IonCardContent className="stack" style={{ gap: 14 }}>
            <div className={tcss.cycles}>
              {([[t.year, nums.personalYear, nums.evidenceIds.personalYear], [t.month, nums.personalMonth, nums.evidenceIds.personalMonth], [t.day, nums.personalDay, nums.evidenceIds.personalDay]] as const).map(([label, value, ev]) => (
                <div key={label} className={tcss.cycleMini} data-evidence={ev}>
                  <div className={tcss.cycleValue}>{value}</div>
                  <div className={tcss.cycleLabel}>{label}</div>
                </div>
              ))}
            </div>
            <p className="body">{c.personalDay[nums.personalDay]}</p>
          </IonCardContent>
        </IonCard>
        )}

        {show('card') && (
        <IonCard data-evidence={draw.evidenceIds[0]}>
          <IonCardContent className={tcss.row} style={{ alignItems: 'flex-start' }}>
            <CardFace card={cd.card} accent="#c9a35a" panel="var(--bg-chip)" art={deckArt('traditional', cd.card)} reversed={cd.reversed} width={96} compact />
            <div className="stack" style={{ gap: 6, minWidth: 0 }}>
              <div className="eyebrow">{t.cardKicker}</div>
              <IonCardTitle className="serif" style={{ fontSize: 24 }}>{cod.name}</IonCardTitle>
              <div className="label-caps">{cod.orientation}</div>
              <p className="body" style={{ fontSize: 14 }}>{cod.meaning}</p>
              <SaveToJournalButton onClick={() => app.addJournal('Card of the day', `${cod.name} · ${cod.orientation}`, composeJournal([{ heading: s.tarot.whatItMeans, text: cod.meaning }]), { recordIds: [draw.record.id], evidence: draw.evidence })} />
              <IonButton fill="clear" color="medium" className="link-button" onClick={() => app.go('tarot')}>{t.fullTarot} →</IonButton>
            </div>
          </IonCardContent>
        </IonCard>
        )}
      </div>

      {sec === 'all' && (
      <IonCard button className={tcss.reportCta} onClick={openReport}>
        <IonCardContent className={tcss.reportBody}>
          <div style={{ maxWidth: 560 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>{app.premium ? t.reportKicker : t.reportLocked}</div>
            <div className="serif" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.15, marginBottom: 8, color: 'var(--ink)' }}>{t.reportTitle}</div>
            <div className="small">{t.reportSub}</div>
          </div>
          <span className={tcss.ctaButton}>{app.premium ? t.readReport : t.unlock}</span>
        </IonCardContent>
      </IonCard>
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
  const pct = Math.round(sky.illum * 100);

  return (
    <div className="screen fade-up" style={{ gap: 18 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">{now.toLocaleDateString(c.locale, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <h1 className="display" style={{ fontSize: 40, lineHeight: 1.08 }}>{greeting}</h1>
      </div>

      <NeedsChart title={t.bigThree} copy={g.big3Copy} />

      <div className="grid-auto">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle className="eyebrow">{g.horoscopeKicker}</IonCardSubtitle>
          </IonCardHeader>
          <IonCardContent className="stack" style={{ gap: 12 }}>
            <IonSelect className={css.selector} label={s.stars.sign} labelPlacement="stacked" interface="action-sheet"
              value={sign} selectedText={c.signs[sign].name} onIonChange={e => app.setUi({ horoSign: Number(e.detail.value) })}>
              {c.signs.map((z, i) => <IonSelectOption key={i} value={i}>{z.name}</IonSelectOption>)}
            </IonSelect>
            <p className="lead">{home.overview}</p>
            <p className="body"><strong style={{ color: 'var(--ink)' }}>{t.love} · </strong>{home.love}</p>
            <IonButton fill="clear" className="link-button" onClick={() => { app.setUi({ period: 'daily', horoSign: sign }); app.go('stars', 'horoscope'); }}>
              {t.fullHoroscope} →
            </IonButton>
          </IonCardContent>
        </IonCard>

        <IonCard data-evidence={sky.phaseEvidenceId}>
          <IonCardContent className={tcss.row}>
            <MoonDisc size={96} illum={sky.illum} waxing={sky.waxing} label={fill(t.moonLabel, { phase: sky.phase, percent: pct })} />
            <div className="stack" style={{ gap: 6 }}>
              <div className="eyebrow">{t.moonKicker}</div>
              <div className="serif" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.1, color: 'var(--ink)' }}>{sky.phase}</div>
              <div className="small">{fill(t.moonLit, { percent: pct, sign: sky.moon.sign.name })}</div>
              <div className="body" style={{ fontSize: 14 }}>{sky.phaseText}</div>
            </div>
          </IonCardContent>
        </IonCard>

        <IonCard>
          <IonCardContent className={tcss.row} style={{ alignItems: 'flex-start' }}>
            <CardFace card={cd.card} accent="#c9a35a" panel="var(--bg-chip)" art={deckArt('traditional', cd.card)} reversed={cd.reversed} width={96} compact />
            <div className="stack" style={{ gap: 6, minWidth: 0 }}>
              <div className="eyebrow">{t.cardKicker}</div>
              <IonCardTitle className="serif" style={{ fontSize: 24 }}>{cd.card.name}</IonCardTitle>
              <div className="label-caps">{cd.reversed ? s.common.reversed : s.common.upright}</div>
              <p className="body" style={{ fontSize: 14 }}>{cd.reversed ? cd.card.reversed : cd.card.upright}</p>
              <IonButton fill="clear" color="medium" className="link-button" onClick={() => app.go('tarot')}>{t.fullTarot} →</IonButton>
            </div>
          </IonCardContent>
        </IonCard>
      </div>
    </div>
  );
}
