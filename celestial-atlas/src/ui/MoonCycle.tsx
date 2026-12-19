// Your Moon and the Zodiac Wheel: the Badges page card, the Today strip, and the passage sheet.
import { IonButton, IonCard, IonCardContent } from '@ionic/react';
import { moonOutline } from 'ionicons/icons';
import { SIGNS } from '../engine/atlas';
import { fill, useContent, useStrings } from '../i18n';
import { NIGHTS_TO_FULL, SIGNS as SIGN_COUNT, STAGES, STARS_PER_SIGN, litFraction, stageIndex, type MoonState, type SkyTask } from '../state/moon';
import { useApp } from '../state/store';
import { MoonPhase } from './BadgeLevel';
import { moonPath } from './moonPath';
import { BottomSheet } from './BottomSheet';
import { Section } from './SectionHead';
import css from './MoonCycle.module.css';

/** A calendar date (YYYY-MM-DD) in the member's language. */
const dayText = (day: string, locale: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Whether the Wheel has anything on it yet (it appears with the first Full Moon or the first star). */
const wheelShown = (m: MoonState) => m.rounds > 0 || m.signs.length > 0 || m.fullUntil !== null || m.stars.some(n => n > 0);

/** The Zodiac Wheel with the member's Moon at its centre. */
export function ZodiacWheel({ moon, label, showRing }: { moon: MoonState; label: string; showRing: boolean }) {
  const c = 120;
  const seg = (i: number, r1: number, r2: number) => {
    const a0 = ((i * 30 - 90) * Math.PI) / 180, a1 = (((i + 1) * 30 - 90) * Math.PI) / 180;
    const p = (r: number, a: number) => `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
    return `M${p(r1, a0)} L${p(r2, a0)} A${r2} ${r2} 0 0 1 ${p(r2, a1)} L${p(r1, a1)} A${r1} ${r1} 0 0 0 ${p(r1, a0)} Z`;
  };
  const at = (r: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: c + r * Math.cos(a), y: c + r * Math.sin(a) };
  };
  const lit = litFraction(moon.nights);
  return (
    <svg className={css.wheel} viewBox="0 0 240 240" role="img" aria-label={label}>
      <defs>
        <radialGradient id="wheelMoon" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.6" stopColor="#ffd25e" />
          <stop offset="1" stopColor="#ff9a3c" />
        </radialGradient>
        <radialGradient id="wheelHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="rgb(255 210 94 / 0.35)" />
          <stop offset="1" stopColor="rgb(255 210 94 / 0)" />
        </radialGradient>
      </defs>
      {showRing && Array.from({ length: Math.min(moon.rounds, 3) }, (_, k) => (
        <circle key={`round-${k}`} cx={c} cy={c} r={116 + k * 1.6} className={css.round} />
      ))}
      {showRing && Array.from({ length: SIGN_COUNT }, (_, i) => {
        const on = moon.signs.includes(i);
        const stars = moon.stars[i] ?? 0;
        const complete = on && stars >= STARS_PER_SIGN;
        const g = at(97, i * 30 + 15);
        return (
          <g key={i} data-sign={i} data-lit={on ? 'true' : 'false'} data-stars={stars}>
            <path d={seg(i, 66, 112)} className={complete ? css.segDone : on ? css.segOn : css.seg} />
            <text x={g.x} y={g.y} className={on ? css.glyphOn : css.glyph} textAnchor="middle" dominantBaseline="central">
              {`${SIGNS[i].glyph}\uFE0E`}
            </text>
            {Array.from({ length: STARS_PER_SIGN }, (_, k) => {
              const p = at(77, i * 30 + 6 + k * 6);
              return <circle key={k} cx={p.x} cy={p.y} r={k < stars ? 2.4 : 1.3} className={k < stars ? css.starOn : css.starOff} />;
            })}
          </g>
        );
      })}
      <circle cx={c} cy={c} r={showRing ? 62 : 110} fill="url(#wheelHalo)" />
      <circle cx={c} cy={c} r={showRing ? 46 : 80} className={css.moonDark} />
      {lit >= 1
        ? <circle cx={c} cy={c} r={showRing ? 46 : 80} fill="url(#wheelMoon)" />
        : lit > 0 && <path d={moonPath(c, c, showRing ? 46 : 80, lit)} fill="url(#wheelMoon)" />}
      <circle cx={c} cy={c} r={showRing ? 46 : 80} className={css.moonRim} />
    </svg>
  );
}

/** Where each Sky Task is done. */
function useTaskAction(): (t: SkyTask) => void {
  const app = useApp();
  return (t: SkyTask) => {
    switch (t) {
      case 'intention_set': app.openIntention({ mode: 'new', origin: null }); break;
      case 'intention_review': app.go('profile', 'intentions'); break;
      case 'tarot_journal': app.go('tarot'); break;
      case 'article': app.go('reading'); break;
      case 'transits': app.go('stars', 'transits'); break;
      case 'cycles': app.go('numbers', 'cycles'); break;
      case 'revisit': app.go('profile'); break;
    }
  };
}

/** The current Sky Task, or what opens them. */
function SkyTaskBox() {
  const app = useApp();
  const m = useStrings().moon;
  const act = useTaskAction();
  const sky = app.skyTask;
  if (!sky) return <p className={css.note} data-sky="locked">{m.skyLocked}</p>;
  const task = m.tasks[sky.task];
  const next = m.quarters[(sky.window.quarter + 1) % 4];
  const until = sky.window.end.toLocaleDateString(app.locale, { month: 'long', day: 'numeric' });
  return (
    <div className={css.task} data-sky={sky.done ? 'done' : 'open'} data-task={sky.task}>
      <div className={css.taskHead}>
        <span className={css.taskKicker}>{m.skyTitle}</span>
        <span className={css.taskWhen}>{fill(m.skyUntil, { quarter: m.quarters[sky.window.quarter], date: until })}</span>
      </div>
      <div className={css.taskTitle}>{task.title}</div>
      {sky.done
        ? <p className={css.note}>{fill(m.skyDone, { quarter: next })}</p>
        : (
          <>
            <p className={css.taskDesc}>{task.desc}</p>
            <IonButton size="small" className={css.taskButton} onClick={() => act(sky.task)}>{m.open}</IonButton>
          </>
        )}
    </div>
  );
}

/** The Badges page card: the Moon in its Wheel, the nights, the phases and their passages, and the Sky Task. */
export function MoonCard() {
  const app = useApp();
  const strings = useStrings();
  const content = useContent();
  const m = strings.moon;
  const moon = app.moon;
  const stage = stageIndex(moon.nights);
  const starCount = moon.stars.reduce((a, b) => a + b, 0);
  const showRing = wheelShown(moon);
  return (
    <div className={css.card} data-nights={moon.nights} data-stage={STAGES[stage].id}>
      <ZodiacWheel moon={moon} showRing={showRing}
        label={`${fill(m.line, { n: moon.nights, total: NIGHTS_TO_FULL, stage: m.stages[STAGES[stage].id] })}. ${fill(m.wheelLabel, { n: moon.signs.length, stars: starCount, rounds: moon.rounds })}`} />
      <div className={css.center}>
        <div className={css.stage}>{m.stages[STAGES[stage].id]}</div>
        <div className={css.nightLine}>{fill(m.night, { n: moon.nights, total: NIGHTS_TO_FULL })}</div>
        {moon.fullUntil && <div className={css.nightLine}>{fill(m.fullUntil, { date: dayText(moon.fullUntil, app.locale) })}</div>}
      </div>
      <div className={css.nights} aria-hidden="true">
        {Array.from({ length: NIGHTS_TO_FULL }, (_, i) => <span key={i} className={i < moon.nights ? css.nightOn : css.nightOff} />)}
      </div>
      <p className={css.rule}>{m.rule}</p>

      <section aria-labelledby="moon-wheel-h" className={css.block}>
        <h3 id="moon-wheel-h" className={css.blockTitle}>{m.wheelTitle}</h3>
        <p className={css.note}>
          {showRing ? fill(m.wheelCount, { n: moon.signs.length }) : m.wheelLocked}
          {moon.rounds > 0 && <> · {fill(m.wheelRounds, { n: moon.rounds })}</>}
        </p>
        {moon.signs.length > 0 && (
          <p className={css.signs}>{moon.signs.map(i => `${SIGNS[i].glyph}\uFE0E ${content.signs[i].name}`).join(' · ')}</p>
        )}
        <p className={css.note}>{m.starsHint}</p>
      </section>

      <SkyTaskBox />

      <section aria-labelledby="moon-phases-h" className={css.block}>
        <h3 id="moon-phases-h" className={css.blockTitle}>{m.stagesTitle}</h3>
        <ol className={css.phases}>
          {STAGES.map((st, i) => {
            const reached = i <= stage;
            return (
              <li key={st.id} className={`${css.phase} ${i === stage ? css.phaseNow : ''}`} data-reached={reached ? 'true' : 'false'}
                aria-current={i === stage ? 'step' : undefined}>
                <div className={css.phaseIcon}><MoonPhase lit={litFraction(st.from)} size={44} /></div>
                <div className={css.phaseText}>
                  <div className={css.phaseName}>{m.stages[st.id]}</div>
                  <div className={css.phaseFrom}>{fill(m.fromNight, { n: st.from })}</div>
                  {reached ? <p className={css.passage}>{m.passages[st.id]}</p> : <p className={css.phaseLocked}>{m.locked}</p>}
                  {i === stage && <div className={css.current}>{m.current}</div>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

/** Today: the Moon, what changed at today's check-in, the Sky Task, and a new phase's passage once. */
export function MoonToday() {
  const app = useApp();
  const strings = useStrings();
  const content = useContent();
  const m = strings.moon;
  const moon = app.moon;
  const stage = stageIndex(moon.nights);
  const n = app.moonNotice;
  const notice = n && (n.wheel ? m.wheelDone
    : n.lit !== null ? fill(m.lit, { sign: content.signs[n.lit].name })
    : fill(n.lost === 1 ? m.lostOne : m.lost, { n: n.lost, night: moon.nights, total: NIGHTS_TO_FULL }));
  const sky = app.skyTask;
  return (
    <>
      <Section icon={moonOutline} tone="violet" title={m.title}>
        <IonCard className={css.today} data-moon-today={moon.nights} data-stage={STAGES[stage].id}>
          <IonCardContent>
            <div className={css.todayRow}>
              <MoonPhase lit={litFraction(moon.nights)} size={56} />
              <div className={css.todayText}>
                <div className={css.todayTitle}>{m.stages[STAGES[stage].id]}</div>
                <div className={css.todayLine}>{fill(m.night, { n: moon.nights, total: NIGHTS_TO_FULL })}</div>
                {sky && !sky.done && <div className={css.todayTask}>{m.skyTitle}: {m.tasks[sky.task].title}</div>}
              </div>
              <IonButton fill="clear" size="small" onClick={() => app.go('profile', 'badges')}>{m.open}</IonButton>
            </div>
            {notice && (
              <div className={css.notice} role="status">
                <span>{notice}</span>
                <IonButton fill="clear" size="small" onClick={app.dismissMoonNotice}>{m.ok}</IonButton>
              </div>
            )}
          </IonCardContent>
        </IonCard>
      </Section>
      <BottomSheet open={stage > moon.shown} onClose={app.markStageShown} kicker={m.title} title={m.stages[STAGES[stage].id]}>
        <div className={css.sheetMoon}><MoonPhase lit={litFraction(moon.nights)} size={120} /></div>
        <p className={css.sheetLine}>{fill(m.night, { n: moon.nights, total: NIGHTS_TO_FULL })}</p>
        <p className={css.passage}>{m.passages[STAGES[stage].id]}</p>
      </BottomSheet>
    </>
  );
}
