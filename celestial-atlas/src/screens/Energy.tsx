import { IonButton, IonIcon, IonSegment, IonSegmentButton, IonLabel } from '@ionic/react';
import { calendarOutline, chevronBack, chevronForward, lockClosedOutline } from 'ionicons/icons';
import { SectionHead } from '../ui/SectionHead';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SIGNS } from '../engine/atlas';
import { ANIMAL_HAN, BRANCHES_HAN, STEMS_HAN, easternYear, type Animal, type Element5 } from '../engine/eastern';
import {
  addDays, birthOf, cycles, dayEnergy, isoDate, monthEnergy, weekEnergy, yearEnergy,
  type Birth, type DayEnergy, type EnergyScope, type Lunation,
} from '../engine/energy';
import { fill, useContent, useStrings } from '../i18n';
import { useApp } from '../state/store';
import { BottomSheet, SheetSection } from '../ui/BottomSheet';
import { MoonDisc } from '../ui/components';
import css from './energy.module.css';
import { dayMarks } from '../state/intentions';
import { IntentionActions, IntentionDayRows } from '../ui/Intentions';

/** A lower-case phrase such as "direct, fast-moving energy" as a sentence. */
const sentence = (t: string) => `${t.charAt(0).toLocaleUpperCase()}${t.slice(1)}${/[.!?]$/.test(t) ? '' : '.'}`;

const pad = (n: number) => String(n).padStart(2, '0');
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };

/** Formats dates in the reader's language. */
function useFmt() {
  const c = useContent();
  return (s: string, o: Intl.DateTimeFormatOptions) => parse(s).toLocaleDateString(c.locale, o);
}

function useBirth(): Birth | null {
  const app = useApp();
  const date = app.chartProfile?.date ?? null;
  return useMemo(() => birthOf(date), [date]);
}

/** Keyword chips from a "a · b · c" or "a, b, c" list. */
function Chips({ list }: { list: string }) {
  return (
    <div className={css.chips}>
      {list.split(/[·,]/).map(k => k.trim()).filter(Boolean).map(k => <span key={k} className={css.chip}>{k.charAt(0).toLocaleUpperCase() + k.slice(1)}</span>)}
    </div>
  );
}

function Han({ animal, small }: { animal: Animal; small?: boolean }) {
  return <span className={small ? css.hanSmall : css.han} lang="zh-Hant" aria-hidden="true">{ANIMAL_HAN[animal]}</span>;
}

/* ---------- Intentions on the calendar ---------- */

/** The member's intentions that start, end or come up for review on a day. */
function IntentionMarks({ date }: { date: string }) {
  const app = useApp();
  const s = useStrings().intentions;
  const marks = app.viewing ? [] : dayMarks(app.intentions, date);
  if (!marks.length) return null;
  return (
    <SheetSection accent="teal" label={s.section}>
      <IntentionDayRows marks={marks} />
    </SheetSection>
  );
}

/* ---------- Readings shown in the sheet ---------- */

function DayReading({ d }: { d: DayEnergy }) {
  const s = useStrings(), e = s.energy;
  const c = useContent();
  const app = useApp();
  const ea = c.eastern;
  const num = c.num[d.number];
  const moonSign = c.signs[d.moon.signIdx];
  const sunSign = c.signs[d.sunSignIdx];
  const animal = ea.animals[d.pillar.animal];
  const el = ea.elements[d.pillar.element];
  const phase = c.phases[d.moon.phaseIdx][0];
  const birthAnimal = app.chartProfile ? ea.animals[easternYear(app.chartProfile.date).animal].name : '';
  return (
    <>
      <SheetSection accent="amber" label={d.personal ? e.personalDay : e.universalDay} title={num.title}
        visual={<span className={css.sheetNumber}>{d.number}</span>}>
        <p className={css.lead}>{c.personalDay[d.number]}</p>
        <Chips list={num.keywords} />
      </SheetSection>

      <SheetSection accent="violet" label={e.western} title={fill(e.phaseIn, { phase, sign: moonSign.name })}
        visual={(
          <span className={css.sheetMoonWrap}>
            <span className={css.sheetMoon}><MoonDisc size={60} illum={d.moon.illum} waxing={d.moon.waxing} label="" /></span>
            <span className={css.sheetMoonPct}>{new Intl.NumberFormat(c.locale, { style: 'percent' }).format(d.moon.illum)}</span>
          </span>
        )}>
        <p className="sr-only">{fill(s.stars.illuminated, { percent: Math.round(d.moon.illum * 100), sign: moonSign.name })}</p>
        <p className={css.lead}>{c.phases[d.moon.phaseIdx][1]}</p>
        {d.lunation && (d.lunation.phaseIdx !== d.moon.phaseIdx || d.lunation.signIdx !== d.moon.signIdx) && (
          <p className={css.lunation}>{fill(e.phaseIn, { phase: c.phases[d.lunation.phaseIdx][0], sign: c.signs[d.lunation.signIdx].name })}</p>
        )}
        <div className={css.facet}>
          <div className={css.facetHead}><span className={css.facetGlyph} aria-hidden="true">{SIGNS[d.moon.signIdx].glyph}</span>{fill(e.moonIn, { sign: moonSign.name })}</div>
          <p>{sentence(moonSign.style)}</p>
          <Chips list={moonSign.keywords} />
        </div>
        <div className={css.facet}>
          <div className={css.facetHead}><span className={css.facetGlyph} aria-hidden="true">{SIGNS[d.sunSignIdx].glyph}</span>{fill(e.season, { sign: sunSign.name })}</div>
          <p>{sentence(sunSign.style)}</p>
        </div>
        {d.lunation && !app.viewing && (
          <IntentionActions reading={{ kind: 'lunation', phase: d.lunation.phaseIdx as 0 | 2 | 4 | 6, sign: d.lunation.signIdx, date: d.date }} />
        )}
      </SheetSection>

      <IntentionMarks date={d.date} />

      <SheetSection accent="teal" label={e.eastern} title={fill(e.dayOf, { animal: animal.name })}
        visual={<Han animal={d.pillar.animal} />}>
        <p className={css.pillar}>
          <span lang="zh-Hant">{fill(e.pillar, { stem: STEMS_HAN[d.pillar.stem], branch: BRANCHES_HAN[d.pillar.branch], element: el.name, yinyang: d.pillar.yang ? ea.yang : ea.yin })}</span>
        </p>
        <p className={css.lead}>{animal.trait}</p>
        <Chips list={animal.keywords} />
        <div className={css.facet}>
          <div className={css.facetHead}>{el.name}</div>
          <p>{sentence(el.theme)}</p>
        </div>
        {d.relation && (
          <div className={css.facet}>
            <div className={css.facetHead}>{fill(e.withYours, { label: ea.relations[d.relation].label, animal: birthAnimal })}</div>
            <p>{ea.relations[d.relation].text}</p>
          </div>
        )}
      </SheetSection>
    </>
  );
}

/* ---------- Day ---------- */

function DayCard({ d, onOpen }: { d: DayEnergy; onOpen: () => void }) {
  const s = useStrings(), e = s.energy;
  const c = useContent();
  const num = c.num[d.number];
  const phase = c.phases[d.moon.phaseIdx][0];
  return (
    <div className={css.energyCard}>
      <div className={css.triple}>
        <div className={css.tripleCell}>
          <div className={css.bigNumber}>{d.number}</div>
          <div className={css.cellLabel}>{d.personal ? e.personalDay : e.universalDay}</div>
        </div>
        <div className={css.tripleCell}>
          <div className={css.moonRing}>
            <MoonDisc size={64} illum={d.moon.illum} waxing={d.moon.waxing} label={fill(e.phaseIn, { phase, sign: c.signs[d.moon.signIdx].name })} />
          </div>
          <div className={css.cellLabel}>{fill(e.moonIn, { sign: c.signs[d.moon.signIdx].name })}</div>
        </div>
        <div className={css.tripleCell}>
          <Han animal={d.pillar.animal} />
          <div className={css.cellLabel}>{fill(e.dayOf, { animal: c.eastern.animals[d.pillar.animal].name })}</div>
        </div>
      </div>
      <h3 className={css.energyTitle}>{num.title}</h3>
      <p className={css.energyText}>{c.personalDay[d.number]}</p>
      <Chips list={num.keywords} />
      {d.lunation && <p className={css.lunation}>{fill(e.phaseIn, { phase: c.phases[d.lunation.phaseIdx][0], sign: c.signs[d.lunation.signIdx].name })}</p>}
      <IonButton expand="block" className={css.cta} onClick={onOpen}>{e.openReading}</IonButton>
    </div>
  );
}

function DayStrip({ sel, onPick }: { sel: string; onPick: (d: string) => void }) {
  const fmt = useFmt();
  const start = addDays(sel, -3);
  return (
    <div className={css.strip} role="group">
      {Array.from({ length: 7 }, (_, i) => addDays(start, i)).map(d => (
        <button key={d} type="button" className={`${css.stripDay} ${d === sel ? css.stripOn : ''}`} onClick={() => onPick(d)}
          aria-pressed={d === sel}>
          <span className={css.stripWk} aria-hidden="true">{fmt(d, { weekday: 'narrow' })}</span>
          <span className={css.stripNum} aria-hidden="true">{Number(d.slice(8))}</span>
          <span className="sr-only">{fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Week ---------- */

function LunationList({ list }: { list: Lunation[] }) {
  const s = useStrings(), e = s.energy;
  const c = useContent();
  const fmt = useFmt();
  if (!list.length) return <p className={css.muted}>{e.noLunations}</p>;
  return (
    <ul className={css.lunations}>
      {list.map(l => (
        <li key={`${l.date}${l.phaseIdx}`}>
          <span className={css.lunDate}>{fmt(l.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
          {fill(e.phaseIn, { phase: c.phases[l.phaseIdx][0], sign: c.signs[l.signIdx].name })}
        </li>
      ))}
    </ul>
  );
}

function WeekView({ sel, birth, onPick, onOpen }: { sel: string; birth: Birth | null; onPick: (d: string) => void; onOpen: (d: string) => void }) {
  const s = useStrings(), e = s.energy;
  const c = useContent();
  const fmt = useFmt();
  const w = useMemo(() => weekEnergy(sel, birth), [sel, birth]);
  const day = w.days.find(d => d.date === sel) ?? w.days[0];
  return (
    <div className={css.energyCard}>
      <div className={css.weekGrid}>
        {w.days.map(d => (
          <button key={d.date} type="button" className={`${css.weekDay} ${d.date === sel ? css.stripOn : ''}`} onClick={() => onPick(d.date)}
            aria-pressed={d.date === sel}>
            <span className={css.stripWk} aria-hidden="true">{fmt(d.date, { weekday: 'short' })}</span>
            <span className={css.weekNum} aria-hidden="true">{d.number}</span>
            <span className="sr-only">{`${fmt(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${d.number}`}</span>
            <span className={css.glyph} aria-hidden="true">{SIGNS[d.moon.signIdx].glyph}</span>
            <Han animal={d.pillar.animal} small />
            {d.lunation && <span className={css.dot} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <h3 className={css.energyTitle}>{fmt(day.date, { weekday: 'long', day: 'numeric', month: 'long' })} · {c.num[day.number].title}</h3>
      <p className={css.energyText}>{c.personalDay[day.number]}</p>
      <p className={css.muted}>{fill(e.moonWeek, { signs: w.moonSigns.map(i => c.signs[i].name).join(', ') })}</p>
      <LunationList list={w.lunations} />
      <IonButton expand="block" className={css.cta} onClick={() => onOpen(day.date)}>{e.openReading}</IonButton>
    </div>
  );
}

/* ---------- Month ---------- */

function MonthView({ sel, birth, onOpen }: { sel: string; birth: Birth | null; onOpen: (d: string) => void }) {
  const s = useStrings(), e = s.energy;
  const c = useContent();
  const fmt = useFmt();
  const app = useApp();
  const [y, mo] = sel.split('-').map(Number);
  const m = useMemo(() => monthEnergy(y, mo, birth), [y, mo, birth]);
  const lead = (parse(m.days[0].date).getDay() + 6) % 7;
  const today = isoDate(app.now);
  const marks = (date: string) => (app.viewing ? [] : dayMarks(app.intentions, date));
  const weekdays = Array.from({ length: 7 }, (_, i) => fmt(addDays('2024-01-01', i), { weekday: 'narrow' })); // 2024-01-01 was a Monday
  return (
    <div className={css.energyCard}>
      <div className={css.headRow}>
        <div className={css.bigNumber}>{m.number}</div>
        <div>
          <div className={css.cellLabel}>{m.personal ? e.personalMonth : e.universalMonth}</div>
          <p className={css.energyText}>{c.personalMonth[m.number]}</p>
        </div>
      </div>
      <Chips list={c.num[m.number].keywords} />
      <div className={css.facts}>
        {m.solarMonths.map((sm, i) => (
          <div key={sm.from} className={css.fact}>
            <Han animal={sm.animal} small />
            <span>{i === 0 ? fill(e.monthOf, { animal: c.eastern.animals[sm.animal].name }) : fill(e.monthOfFrom, { animal: c.eastern.animals[sm.animal].name, date: fmt(sm.from, { day: 'numeric', month: 'short' }) })}</span>
          </div>
        ))}
        {m.sunSigns.map((ss, i) => (
          <div key={ss.from} className={css.fact}>
            <span className={css.glyph} aria-hidden="true">{SIGNS[ss.signIdx].glyph}</span>
            <span>{i === 0 ? fill(e.season, { sign: c.signs[ss.signIdx].name }) : fill(e.seasonFrom, { sign: c.signs[ss.signIdx].name, date: fmt(ss.from, { day: 'numeric', month: 'short' }) })}</span>
          </div>
        ))}
      </div>
      <div className={css.monthGrid} role="group" aria-label={fmt(m.days[0].date, { month: 'long', year: 'numeric' })}>
        {weekdays.map((w, i) => <div key={`h${i}`} className={css.monthHead} aria-hidden="true">{w}</div>)}
        {Array.from({ length: lead }, (_, i) => <div key={`b${i}`} />)}
        {m.days.map(d => (
          <button key={d.date} type="button" className={`${css.monthDay} ${d.date === today ? css.monthToday : ''}`} onClick={() => onOpen(d.date)}
          >
            <span className={css.monthDate} aria-hidden="true">{Number(d.date.slice(8))}</span>
            <span className={css.monthNum} aria-hidden="true">{d.number}</span>
            <span className="sr-only">{`${fmt(d.date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${d.number}${d.lunation ? `, ${c.phases[d.lunation.phaseIdx][0]}` : ''}${marks(d.date).map(m => `, ${s.intentions.calendar[m.what]}`).join('')}`}</span>
            {d.lunation && <span className={css.lunGlyph} aria-hidden="true">{['●', '', '◐', '', '○', '', '◑'][d.lunation.phaseIdx]}</span>}
            {marks(d.date).length > 0 && <span className={css.intentionDot} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <LunationList list={m.lunations} />
    </div>
  );
}

/* ---------- Year ---------- */

function YearView({ sel, birth, onMonth }: { sel: string; birth: Birth | null; onMonth: (d: string) => void }) {
  const s = useStrings(), e = s.energy;
  const c = useContent();
  const fmt = useFmt();
  const app = useApp();
  const year = Number(sel.slice(0, 4));
  const yr = useMemo(() => yearEnergy(year, birth), [year, birth]);
  const ea = c.eastern;
  const animal = ea.animals[yr.eastern.animal].name;
  const birthAnimal = app.chartProfile ? ea.animals[easternYear(app.chartProfile.date).animal].name : '';
  return (
    <div className={css.energyCard}>
      <div className={css.headRow}>
        <div className={css.bigNumber}>{yr.number}</div>
        <div>
          <div className={css.cellLabel}>{yr.personal ? e.personalYear : e.universalYear}</div>
          <p className={css.energyText}>{c.personalYear[yr.number]}</p>
        </div>
      </div>
      <Chips list={c.num[yr.number].keywords} />
      <div className={css.eastYear}>
        <Han animal={yr.eastern.animal} />
        <div>
          <h3 className={css.energyTitle}>{fill(e.yearOf, { element: ea.elements[yr.eastern.element].name, animal })}</h3>
          <p className={css.muted}>{fill(e.yearBegan, { date: fmt(yr.eastern.starts, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
          <p className={css.energyText}>{ea.animals[yr.eastern.animal].trait}</p>
          {yr.relation && <p className={css.energyText}><strong>{fill(e.withYours, { label: ea.relations[yr.relation].label, animal: birthAnimal })}.</strong> {ea.relations[yr.relation].text}</p>}
        </div>
      </div>
      <div className={css.facts}>
        {(['jupiter', 'saturn'] as const).map(p => yr[p].map((ch, i) => (
          <div key={`${p}${ch.from}`} className={css.fact}>
            <span className={css.glyph} aria-hidden="true">{SIGNS[ch.signIdx].glyph}</span>
            <span>{fill(p === 'jupiter' ? e.jupiterIn : e.saturnIn, { sign: c.signs[ch.signIdx].name })}{i > 0 ? ` ${fill(e.fromDate, { date: fmt(ch.from, { day: 'numeric', month: 'short' }) })}` : ''}</span>
          </div>
        )))}
      </div>
      <div className={css.yearGrid}>
        {yr.months.map(m => (
          <button key={m.month} type="button" className={css.yearMonth} onClick={() => onMonth(`${year}-${pad(m.month)}-01`)}>
            <span className={css.stripWk}>{fmt(`${year}-${pad(m.month)}-01`, { month: 'short' })}</span>
            <span className={css.weekNum}>{m.number}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Calendar ---------- */

export function EnergyCalendar() {
  const app = useApp();
  const s = useStrings(), e = s.energy;
  const fmt = useFmt();
  const birth = useBirth();
  const today = isoDate(app.now);
  const [chosenScope, setScope] = useState<EnergyScope>('day');
  const scope: EnergyScope = app.premium ? chosenScope : 'day';
  const [sel, setSel] = useState(today);
  const [sheet, setSheet] = useState<string | null>(null);
  const day = useMemo(() => dayEnergy(sel, birth), [sel, birth]);
  const sheetDay = useMemo(() => (sheet ? dayEnergy(sheet, birth) : null), [sheet, birth]);
  const root = useRef<HTMLElement>(null);

  // Asked to open at a month (campaign card, ?energy= link): the month view for Atlas+, otherwise
  // the day view on the first of that month, since week, month and year are part of Atlas+.
  // The month is applied while rendering (React's pattern for state that follows a prop); the
  // effect then clears the request and scrolls the calendar into view.
  const focus = app.ui.energyFocus;
  const [applied, setApplied] = useState<string | null>(null);
  if (focus && focus !== applied) {
    setApplied(focus);
    setSel(`${focus}-01`);
    if (app.premium) setScope('month');
  }
  const { setUi } = app;
  useEffect(() => {
    if (!focus) return;
    setUi({ energyFocus: null });
    requestAnimationFrame(() => root.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }, [focus, setUi]);
  if (!focus && applied) setApplied(null);

  const shift = (dir: 1 | -1) => {
    const d = parse(sel);
    if (scope === 'day') d.setDate(d.getDate() + dir);
    else if (scope === 'week') d.setDate(d.getDate() + 7 * dir);
    else if (scope === 'month') { d.setDate(1); d.setMonth(d.getMonth() + dir); }
    else { d.setDate(1); d.setFullYear(d.getFullYear() + dir); }
    setSel(isoDate(d));
  };
  const heading = scope === 'day' ? fmt(sel, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : scope === 'week' ? fill(e.weekOf, { date: fmt(weekEnergy(sel, null).start, { day: 'numeric', month: 'long' }) })
      : scope === 'month' ? fmt(sel, { month: 'long', year: 'numeric' }) : sel.slice(0, 4);

  return (
    <section ref={root} className={css.calendar} aria-label={e.title}>
      <SectionHead icon={calendarOutline} title={e.title}
        action={sel !== today ? <IonButton fill="clear" size="small" onClick={() => setSel(today)}>{e.today}</IonButton> : undefined} />
      <IonSegment mode="ios" className={`pill-segment ${css.scopes}`} value={scope} aria-label={e.title}
        onIonChange={ev => {
          const k = ev.detail.value as EnergyScope;
          // Week, month and year are part of Atlas+; the day view is open to everyone.
          if (k !== 'day' && !app.premium) { ev.target.value = scope; app.openPaywall(); return; }
          setScope(k);
        }}>
        {(['day', 'week', 'month', 'year'] as const).map(k => (
          <IonSegmentButton key={k} value={k} aria-label={k !== 'day' && !app.premium ? `${e[k]} · Atlas+` : undefined}>
            <IonLabel>{e[k]}{k !== 'day' && !app.premium && <IonIcon aria-hidden="true" icon={lockClosedOutline} className={css.scopeLock} />}</IonLabel>
          </IonSegmentButton>
        ))}
      </IonSegment>
      <div className={css.nav}>
        <IonButton fill="clear" size="small" aria-label={e.previous} onClick={() => shift(-1)}><IonIcon slot="icon-only" icon={chevronBack} aria-hidden="true" /></IonButton>
        <div className={css.navLabel} aria-live="polite">{heading}</div>
        <IonButton fill="clear" size="small" aria-label={e.next} onClick={() => shift(1)}><IonIcon slot="icon-only" icon={chevronForward} aria-hidden="true" /></IonButton>
      </div>
      {scope === 'day' && (<><DayStrip sel={sel} onPick={setSel} /><DayCard d={day} onOpen={() => setSheet(sel)} /></>)}
      {scope === 'week' && <WeekView sel={sel} birth={birth} onPick={setSel} onOpen={setSheet} />}
      {scope === 'month' && <MonthView sel={sel} birth={birth} onOpen={setSheet} />}
      {scope === 'year' && <YearView sel={sel} birth={birth} onMonth={d => { setSel(d); setScope('month'); }} />}
      {!birth && <p className={css.muted}>{e.addBirth}</p>}
      <p className={css.note}>{e.note}</p>
      <BottomSheet open={sheet !== null} onClose={() => setSheet(null)} kicker={e.title}
        title={sheet ? fmt(sheet, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}>
        {sheetDay && <DayReading d={sheetDay} />}
      </BottomSheet>
    </section>
  );
}

/* ---------- Three traditions ---------- */

type Tradition = 'numerology' | 'eastern' | 'western';

export function TraditionCards() {
  const app = useApp();
  const s = useStrings(), e = s.energy, t = s.today;
  const c = useContent();
  const fmt = useFmt();
  const [open, setOpen] = useState<Tradition | null>(null);
  const today = isoDate(app.now);
  const p = app.chartProfile, d = app.derived;
  const ea = c.eastern;
  const lifePath = d?.nums.lifePath;
  const num = lifePath ?? cycles(today, null).day;
  const ey = easternYear(p ? p.date : today);
  const sunIdx = d ? d.chart.sun.signIdx : app.sky.sun.signIdx;
  const animal = ea.animals[ey.animal].name;
  const el = (k: Element5) => ea.elements[k];

  const tiles: { k: Tradition; kicker: string; big: ReactNode; label: string }[] = [
    { k: 'numerology', kicker: e.numerology, big: <span className={css.tileNumber}>{num}</span>, label: lifePath ? e.lifePath : e.universalDay },
    { k: 'eastern', kicker: e.eastern, big: <Han animal={ey.animal} />, label: animal },
    { k: 'western', kicker: e.western, big: <span className={css.tileGlyph} aria-hidden="true">{SIGNS[sunIdx].glyph}</span>, label: p ? c.signs[sunIdx].name : fill(e.season, { sign: c.signs[sunIdx].name }) },
  ];

  return (
    <>
      <div className={css.tiles}>
        {tiles.map(tile => (
          <button key={tile.k} type="button" className={`${css.tile} ${css[`tile_${tile.k}`]}`} onClick={() => setOpen(tile.k)}>
            <span className={css.tileKicker}>{tile.kicker}</span>
            {tile.big}
            <span className={css.tileLabel}>{tile.label}</span>
          </button>
        ))}
      </div>
      <BottomSheet open={open === 'numerology'} onClose={() => setOpen(null)} kicker={e.numerology}
        title={lifePath ? `${e.lifePath} ${lifePath}` : `${e.universalDay} ${num}`}>
        <SheetSection accent="amber" label={c.num[num].keywords} title={c.num[num].title}>
          <p>{lifePath ? c.num[num].core : c.personalDay[num]}</p>
          {lifePath && <p>{c.numTypes.lifePath.frame}</p>}
        </SheetSection>
        {lifePath ? <IonButton expand="block" className={css.cta} onClick={() => { setOpen(null); app.go('numbers'); }}>{s.tabs.numbers}</IonButton>
          : <p className={css.muted}>{e.addBirth}</p>}
      </BottomSheet>
      <BottomSheet open={open === 'eastern'} onClose={() => setOpen(null)} kicker={e.eastern}
        title={p ? fill(e.born, { element: el(ey.element).name, animal }) : fill(e.yearOf, { element: el(ey.element).name, animal })}>
        <SheetSection accent="teal" label={ea.animals[ey.animal].keywords} title={animal}>
          <p>{ea.animals[ey.animal].trait}</p>
          <p>{el(ey.element).name} · {ey.yang ? ea.yang : ea.yin}: {el(ey.element).theme}.</p>
          <p className={css.muted}>{fill(e.yearBegan, { date: fmt(ey.starts, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
        </SheetSection>
        {!p && <p className={css.muted}>{e.addBirth}</p>}
      </BottomSheet>
      <BottomSheet open={open === 'western'} onClose={() => setOpen(null)} kicker={e.western} title={p ? e.bigThree : fill(e.season, { sign: c.signs[sunIdx].name })}>
        {d ? (
          <>
            <SheetSection accent="violet" label={t.sun} title={`${SIGNS[d.chart.sun.signIdx].glyph} ${d.chart.sun.sign.name}`}><p>{c.signs[d.chart.sun.signIdx].core}</p></SheetSection>
            <SheetSection accent="violet" label={t.moon} title={d.chart.moon.uncertain ? fill(t.or, { a: d.chart.moon.possibleSigns[0].name, b: d.chart.moon.possibleSigns[d.chart.moon.possibleSigns.length - 1].name }) : d.chart.moon.sign.name} />
            <SheetSection accent="violet" label={t.rising} title={d.chart.rising ? d.chart.rising.sign.name : t.addBirthTime} />
            <IonButton expand="block" className={css.cta} onClick={() => { setOpen(null); app.go('stars', 'chart'); }}>{s.stars.chart}</IonButton>
          </>
        ) : (
          <>
            <SheetSection accent="violet" label={c.signs[sunIdx].keywords} title={c.signs[sunIdx].name}><p>{c.signs[sunIdx].core}</p></SheetSection>
            <p className={css.muted}>{e.addBirth}</p>
          </>
        )}
      </BottomSheet>
    </>
  );
}
