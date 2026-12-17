import css from './screens.module.css';

const C = 100; // centre of the 200 × 200 drawing
const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

// A decorative birth chart: zodiac ring, degree ticks, house cusps, planets and aspect lines.
// It illustrates the idea of a chart; it is not anyone's calculated chart.
const SIGNS = Array.from({ length: 12 }, (_, i) => i * 30);
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const HOUSES = [8, 38, 66, 97, 129, 160, 188, 218, 246, 277, 309, 340];
const PLANETS = [14, 52, 61, 118, 143, 201, 232, 259, 297, 326];
const ASPECTS: [number, number][] = [[0, 4], [1, 6], [2, 8], [3, 7], [4, 9], [5, 1], [6, 9]];

export function Splash() {
  return (
    <div className={css.splash} role="status" aria-label="Celestial Atlas">
      <div className={css.splashStage} aria-hidden="true">
        <svg className={css.splashChart} viewBox="0 0 200 200">
          <circle cx={C} cy={C} r={96} className={css.chartLine} />
          <circle cx={C} cy={C} r={82} className={css.chartLine} />
          <circle cx={C} cy={C} r={52} className={css.chartFaint} />
          {TICKS.map(d => {
            const a = polar(96, d), b = polar(d % 30 === 0 ? 82 : 91, d);
            return <line key={`t${d}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={d % 30 === 0 ? css.chartLine : css.chartFaint} />;
          })}
          {SIGNS.map(d => {
            const p = polar(89, d + 15);
            return <circle key={`s${d}`} cx={p.x} cy={p.y} r={1.6} className={css.chartGlyph} />;
          })}
          {HOUSES.map(d => {
            const a = polar(82, d), b = polar(52, d);
            return <line key={`h${d}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={css.chartFaint} />;
          })}
          {ASPECTS.map(([i, j]) => {
            const a = polar(50, PLANETS[i]), b = polar(50, PLANETS[j]);
            return <line key={`a${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={css.chartAspect} />;
          })}
          {PLANETS.map(d => {
            const p = polar(70, d);
            return <circle key={`p${d}`} cx={p.x} cy={p.y} r={2.6} className={css.chartPlanet} />;
          })}
        </svg>
        <svg className={css.splashLogo} viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="19" className={css.logoRing} />
          <circle cx="32" cy="32" r="13" className={css.logoDash} />
          <path d="M32 8v48M8 32h48" className={css.logoCross} />
          <circle cx="32" cy="32" r="5" className={css.logoCore} />
        </svg>
      </div>
      <div className={css.splashKicker}>Tarot · Numbers · Stars</div>
      <h1 className={css.splashTitle}>Celestial Atlas</h1>
      <div className={css.sweepTrack} aria-hidden="true"><div className={css.sweep} /></div>
    </div>
  );
}
