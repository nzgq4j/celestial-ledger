import type { BlueskyPost } from '../platform/bluesky';
import { STATUS_NAMES, dayTitle, glyph, monthName, monthRange, postGlyph, postSubject, shiftMonth } from '../state/blueskyCalendar';
import cal from './blueskyCalendar.module.css';

// A month of UTC days (Monday first). Each day shows its posts as marks (a sign's glyph for a
// horoscope, a star for tarot, the number for numerology) coloured by status: filled for posted,
// outlined for planned, red for failed, dashed for missed, struck for skipped.

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHOWN = 4;
const LEGEND: BlueskyPost['status'][] = ['posted', 'planned', 'failed', 'missed', 'skipped'];

function Mark({ p }: { p: BlueskyPost }) {
  // Drawn by CSS from data-glyph, so a numerology number is not read as part of the day button's name.
  return <span className={`${cal.mark} ${cal.drawn} ${cal[p.status]}`} aria-hidden="true" data-glyph={postGlyph(p)} />;
}

export function BlueskyCalendar({ month, posts, today, selected, onSelect, onMonth }: {
  month: string; posts: BlueskyPost[]; today: string; selected: string;
  onSelect: (day: string) => void; onMonth: (month: string) => void;
}) {
  const { days, firstWeekday } = monthRange(month);
  const byDay = new Map<string, BlueskyPost[]>();
  for (const p of posts) byDay.set(p.day, [...(byDay.get(p.day) ?? []), p]);
  const count = (s: BlueskyPost['status']) => posts.filter(p => p.status === s).length;
  const summary = [
    `${count('posted')} posted`, `${count('planned')} planned`,
    ...(count('failed') ? [`${count('failed')} failed`] : []), ...(count('missed') ? [`${count('missed')} missed`] : []),
  ].join(' · ');

  return (
    <div>
      <div className={cal.head}>
        <h3 className={cal.month} aria-live="polite">{monthName(month)}</h3>
        <div className={cal.nav}>
          <button type="button" className={cal.navButton} aria-label="Previous month" onClick={() => onMonth(shiftMonth(month, -1))}>‹</button>
          <button type="button" className={cal.navButton} aria-label="Next month" onClick={() => onMonth(shiftMonth(month, 1))}>›</button>
        </div>
      </div>
      <div className={cal.grid}>
        {WEEKDAYS.map(w => <div key={w} className={cal.weekday} aria-hidden="true">{w}</div>)}
        {Array.from({ length: firstWeekday }, (_, i) => <div key={`b${i}`} className={cal.blank} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, i) => {
          const day = `${month}-${String(i + 1).padStart(2, '0')}`;
          const list = byDay.get(day) ?? [];
          const label = `${dayTitle(day)}: ${list.length ? list.map(p => `${p.kind === 'horoscope' ? '' : `${p.kind} `}${postSubject(p)} ${STATUS_NAMES[p.status].toLowerCase()}`).join(', ') : 'no posts'}`;
          const cls = [cal.day, day < today ? cal.past : '', day === today ? cal.today : '', day === selected ? cal.selected : ''].join(' ');
          return (
            <button key={day} type="button" className={cls} aria-label={label} aria-pressed={day === selected} onClick={() => onSelect(day)}>
              <span className={cal.date}>{i + 1}</span>
              <span className={cal.marks}>
                {list.slice(0, SHOWN).map(p => <Mark key={p.id} p={p} />)}
                {list.length > SHOWN && <span className={cal.more}>+{list.length - SHOWN}</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div className={cal.legend} aria-hidden="true">
        {LEGEND.map(s => (
          <span key={s} className={cal.legendItem}><span className={`${cal.mark} ${cal[s]}`}>{glyph('leo')}</span>{STATUS_NAMES[s]}</span>
        ))}
      </div>
      <div className={cal.legend} aria-hidden="true">
        <span className={cal.legendItem}><span className={`${cal.mark} ${cal.planned}`}>{glyph('leo')}</span>Horoscope (sign)</span>
        <span className={cal.legendItem}><span className={`${cal.mark} ${cal.planned}`}>{postGlyph({ kind: 'tarot', sign: null, subject: null })}</span>Tarot</span>
        <span className={cal.legendItem}><span className={`${cal.mark} ${cal.planned}`}>7</span>Numerology (number)</span>
      </div>
      <p className={cal.summary}>This month: {summary}. Days are UTC.</p>
    </div>
  );
}
