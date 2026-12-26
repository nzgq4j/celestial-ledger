import { IonButton, IonCard, IonCardContent, IonIcon, IonItem, IonLabel, IonList, IonNote } from '@ionic/react';
import { DateTime } from 'luxon';
import { chevronBackOutline, chevronForwardOutline, gitNetworkOutline, planetOutline, sunnyOutline } from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import { dayChart, findAspects } from '../engine/atlas';
import { aspectText, localizeDayChart } from '../engine/localize';
import { largestCityIn, loadPlaces, placeLabel, type Place } from '../engine/places';
import { fill, useContent, useStrings } from '../i18n';
import { KEYS, load, save } from '../platform/storage';
import { useApp } from '../state/store';
import { BalanceCards } from '../ui/BalanceCards';
import { ChartWheel } from '../ui/ChartWheel';
import { CalcDetails } from '../ui/components';
import { Section } from '../ui/SectionHead';
import { sectionCss as sec } from '../ui/sectionCss';
import { ASPECT_COLOR, buildWheel } from '../ui/wheel';
import { PlaceSearch } from './PlaceSearch';
import css from './screens.module.css';

/**
 * The city the chart is drawn for: the one chosen on this device, else the largest city in the device's
 * time zone, else the birthplace. Undefined while it loads; null when there is none.
 */
function useDayPlace(fallback: Place | null) {
  const [place, setPlace] = useState<Place | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const saved = await load<Place | null>(KEYS.dayPlace, null);
      const found = saved ?? largestCityIn(await loadPlaces(), Intl.DateTimeFormat().resolvedOptions().timeZone) ?? fallback;
      if (alive) setPlace(p => p ?? found);
    })();
    return () => { alive = false; };
  }, [fallback]);
  const choose = (p: Place) => { setPlace(p); void save(KEYS.dayPlace, p); };
  return [place, choose] as const;
}

/** The sky at noon for one day and city, drawn as a chart. It needs no birth details. */
export function DayChartTab() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.stars;
  const c = useContent();
  const [place, choosePlace] = useDayPlace(app.chartProfile?.place ?? null);
  const [offset, setOffset] = useState(0);
  const [editing, setEditing] = useState(false);

  const date = place ? DateTime.fromJSDate(app.now, { zone: place.timeZone }).plus({ days: offset }).toISODate()! : null;
  const day = useMemo(() => (place && date ? localizeDayChart(dayChart(date, place), c) : null), [place, date, c]);
  const picker = <PlaceSearch value={place ?? null} label={s.dayCity} onChange={p => { choosePlace(p); setEditing(false); }} />;

  if (place === undefined) return null;
  if (!place || !date || !day) {
    return <IonCard><IonCardContent className="stack" style={{ gap: 12 }}><p className="body">{s.dayNeedsCity}</p>{picker}</IonCardContent></IonCard>;
  }

  const { bodies, rising, mc } = day;
  const aspects = findAspects(bodies, day.record.id).sort((a, b) => a.orb - b.orb);
  const dateLabel = new Date(`${date}T12:00:00`).toLocaleDateString(c.locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const list = [...bodies, { ...rising, name: s.ascendant }].map(b => fill(s.placementIn, { body: b.name, sign: b.sign.name })).join(', ');
  const wheel = buildWheel(day, bodies, aspects, c.signs.map(x => x.name));
  const degrees = (p: { deg: number; min: number }) => `${p.deg}°${String(p.min).padStart(2, '0')}′`;
  const facts = [
    { label: s.daySun, value: bodies[0].sign.name, glyph: bodies[0].sign.glyph, ev: bodies[0].evidenceId },
    { label: s.dayMoon, value: bodies[1].sign.name, glyph: bodies[1].sign.glyph, ev: bodies[1].evidenceId },
    { label: s.ascendant, value: rising.sign.name, glyph: rising.sign.glyph, ev: rising.evidenceId },
    { label: s.midheaven, value: mc.sign.name, glyph: mc.sign.glyph, ev: mc.evidenceId },
  ];
  const rows = [
    ...bodies.map(b => ({ key: b.key as string, name: b.name, glyph: b.glyph, pos: b, retro: 'retro' in b && b.retro, house: b.house as number | null, ev: b.evidenceId, houseEv: b.houseEvidenceId as string | undefined })),
    { key: 'rising', name: s.ascendant, glyph: 'AC', pos: rising, retro: false, house: null, ev: rising.evidenceId, houseEv: undefined },
    { key: 'mc', name: s.midheaven, glyph: 'MC', pos: mc, retro: false, house: null, ev: mc.evidenceId, houseEv: undefined },
  ];

  return (
    <div className="stack" style={{ gap: 16 }} data-testid="day-chart">
      <Section icon={sunnyOutline} title={s.day}>
        <IonCard>
          <IonCardContent className="stack" style={{ gap: 16 }}>
            <div className={css.dayHead}>
              <IonButton fill="clear" aria-label={s.dayPrev} onClick={() => setOffset(o => o - 1)}><IonIcon slot="icon-only" icon={chevronBackOutline} aria-hidden="true" /></IonButton>
              <div aria-live="polite">
                <h3 className={sec.cardTitle} data-testid="day-date">{dateLabel}</h3>
                <p className="small" style={{ margin: '4px 0 0' }}>{fill(s.dayCast, { place: placeLabel(place) })}</p>
              </div>
              <IonButton fill="clear" aria-label={s.dayNext} onClick={() => setOffset(o => o + 1)}><IonIcon slot="icon-only" icon={chevronForwardOutline} aria-hidden="true" /></IonButton>
            </div>
            <div className={css.dayActions}>
              <IonButton size="small" fill="outline" aria-expanded={editing} onClick={() => setEditing(v => !v)}>{s.dayChangeCity}</IonButton>
              {offset !== 0 && <IonButton size="small" fill="clear" onClick={() => setOffset(0)}>{s.dayToday}</IonButton>}
            </div>
            {editing && picker}
            <div className="grid-auto" style={{ gap: 24, alignItems: 'center' }}>
              <div className="stack" style={{ gap: 12, alignItems: 'center' }}>
                <ChartWheel wheel={wheel} label={fill(s.dayWheelLabel, { date: dateLabel, list })} />
                <p className="note" style={{ textAlign: 'center', maxWidth: 420, lineHeight: 1.5 }}>{s.dayWheelNote}</p>
              </div>
              <div className={css.dayFacts}>
                {facts.map(f => (
                  <div key={f.label} className={css.dayFact} data-evidence={f.ev}>
                    <div className={css.areaLabel}>{f.label}</div>
                    <div className={css.dayFactValue}><span className="glyph" aria-hidden="true">{f.glyph} </span>{f.value}</div>
                  </div>
                ))}
                <div className={`${css.dayFact} ${css.dayFactWide}`} data-evidence={day.phaseEvidenceId}>
                  <div className={css.areaLabel}>{s.moonPhase}</div>
                  <div className={css.dayFactValue}>{day.phase}</div>
                  <p className="body" style={{ margin: '4px 0 0' }}>{day.phaseText}</p>
                </div>
              </div>
            </div>
          </IonCardContent>
        </IonCard>
      </Section>

      <Section icon={planetOutline} tone="violet" title={s.dayPlacements}>
        <IonCard>
          <IonList lines="full">
            {rows.map(r => (
              <IonItem key={r.key} data-evidence={r.ev}>
                <span slot="start" className={r.house === null ? undefined : 'glyph'} style={{ fontSize: r.house === null ? 14 : 24, fontWeight: 700, color: 'var(--gold-bright)', width: 32, textAlign: 'center' }} aria-hidden="true">{r.glyph}</span>
                <IonLabel className="ion-text-wrap">
                  <h3>{fill(s.placementIn, { body: r.name, sign: r.pos.sign.name })}</h3>
                  <p>{degrees(r.pos)}{r.retro ? ` ℞ ${s.retrograde}` : ''}</p>
                </IonLabel>
                {r.house !== null && <IonNote slot="end" style={{ alignSelf: 'center', padding: 0, fontSize: 14 }} data-evidence={r.houseEv}>{fill(s.dayHouse, { n: r.house })}</IonNote>}
              </IonItem>
            ))}
          </IonList>
        </IonCard>
      </Section>

      <Section icon={gitNetworkOutline} tone="teal" title={s.aspects}>
        <IonCard>
          <IonList lines="full">
            {aspects.map(a => (
              <IonItem key={a.evidenceId} data-evidence={a.evidenceId}>
                <span slot="start" className="glyph" style={{ fontSize: 18, color: ASPECT_COLOR[a.def.kind], width: 22, textAlign: 'center' }} aria-hidden="true">{a.def.glyph}</span>
                <IonLabel className="ion-text-wrap">
                  <h3>{a.aName} {aspectText(a, c).name} {a.bName} <IonNote>· {fill(s.orb, { orb: a.orb.toFixed(1) })}</IonNote></h3>
                  <p>{fill(s.aspectLine, { a: a.aName, b: a.bName, text: s.dayAspects[a.def.name as keyof typeof s.dayAspects] })}</p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        </IonCard>
      </Section>

      <BalanceCards placements={[...bodies, rising]} />
      <p className="note">{s.positionsNote}</p>
      <CalcDetails records={[day.record]} summary={strings.common.howCalculated} />
    </div>
  );
}
