// The Badges page's Moon drawing, the constellation of badges and the yearly recap.
import { BADGE_GROUPS, BADGE_IDS, type BadgeId, type BadgeState } from '../state/badges';
import { fill } from '../i18n';
import css from './BadgeLevel.module.css';
import { moonPath } from './moonPath';

/** A waxing Moon, lit from 0 (New) to 1 (Full). */
export function MoonPhase({ lit, size = 64 }: { lit: number; size?: number }) {
  const r = 26, cx = 32, cy = 32;
  const id = `moonLit${Math.round(lit * 1000)}`;
  return (
    <svg className={css.moon} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.6" stopColor="#ffd25e" />
          <stop offset="1" stopColor="#ff9a3c" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} className={css.moonDark} />
      {lit >= 1 ? <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} /> : lit > 0 && <path d={moonPath(cx, cy, r, lit)} fill={`url(#${id})`} />}
      <circle cx={cx} cy={cy} r={r} className={css.moonRim} />
    </svg>
  );
}

/** A fixed, even scatter of stars: the same badge always sits in the same place. */
function starPosition(i: number, total: number): { x: number; y: number } {
  const golden = 2.399963229728653;
  const t = (i + 0.5) / total;
  const x = 14 + t * 292;
  const y = 70 + Math.sin(i * golden) * 44 + Math.cos(i * 1.7) * 8;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

/** Every badge as a star; earned badges are lit and joined to the earned stars of their group. */
export function Constellation({ state, label }: { state: BadgeState; label: string }) {
  const order: BadgeId[] = BADGE_GROUPS.flatMap(g => [...g.badges]);
  const pos = new Map(order.map((id, i) => [id, starPosition(i, order.length)]));
  const lines: { a: BadgeId; b: BadgeId }[] = [];
  for (const g of BADGE_GROUPS) {
    const lit = (g.badges as readonly BadgeId[]).filter(id => state.earned[id]);
    for (let i = 1; i < lit.length; i++) lines.push({ a: lit[i - 1], b: lit[i] });
  }
  return (
    <svg className={css.sky} viewBox="0 0 320 140" role="img" aria-label={label}>
      {lines.map(({ a, b }) => {
        const p = pos.get(a)!, q = pos.get(b)!;
        return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={css.line} />;
      })}
      {order.map(id => {
        const p = pos.get(id)!;
        const on = !!state.earned[id];
        return (
          <g key={id} data-star={id} data-lit={on ? 'true' : 'false'}>
            {on && <circle cx={p.x} cy={p.y} r={7} className={css.glow} />}
            <circle cx={p.x} cy={p.y} r={on ? 3.2 : 1.8} className={on ? css.starOn : css.starOff} />
          </g>
        );
      })}
    </svg>
  );
}

export interface RecapStrings { recapIntro: string; recapDays: string; recapBadges: string; recapCards: string; recapSeasons: string }

/** The private yearly recap, shown once A Year in the Atlas is earned. Nothing here is shared. */
/** Counts from the member's intentions over the past year, shown under the year's stats. */
export interface IntentionRecap { title: string; lines: string[] }

export function YearRecap({ state, s, locale, intentions }: { state: BadgeState; s: RecapStrings; locale: string; intentions?: IntentionRecap | null }) {
  const first = state.earned.first_light;
  if (!state.earned.year_in_atlas || !first) return null;
  const since = new Date(first).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });
  const stats = [
    { label: s.recapDays, value: String(state.checkInDays) },
    { label: s.recapBadges, value: String(BADGE_IDS.filter(id => state.earned[id]).length + state.events.length) },
    { label: s.recapCards, value: String(state.cards.length) },
    { label: s.recapSeasons, value: `${state.seasons.length}/12` },
  ];
  return (
    <div className={css.recap}>
      <p className={css.note}>{fill(s.recapIntro, { date: since })}</p>
      <div className={css.recapGrid}>
        {stats.map(x => (
          <div key={x.label} className={css.recapStat}>
            <div className={css.recapValue}>{x.value}</div>
            <div className={css.recapLabel}>{x.label}</div>
          </div>
        ))}
      </div>
      {intentions && intentions.lines.length > 0 && (
        <p className={css.note}><strong>{intentions.title}:</strong> {intentions.lines.join(' · ')}</p>
      )}
    </div>
  );
}
