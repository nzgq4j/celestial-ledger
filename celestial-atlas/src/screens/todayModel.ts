import { drawCards, horoscope, recordDraw, report } from '../engine/atlas';
import { cardsIn } from '../engine/localize';
import { fill, useContent, useStrings } from '../i18n';
import { refThemes, todayIso, type Candidate, type ReadingRef } from '../state/intentions';
import { useApp } from '../state/store';

/** Opens the Atlas Report for members; shows the paywall otherwise. */
export function useOpenReport() {
  const app = useApp();
  const s = useStrings();
  const c = useContent();
  return () => {
    if (!app.premium) return app.openPaywall();
    // The report draws on name numbers; legacy profiles may not have the full birth name yet.
    if (!app.chartProfile?.name.trim()) {
      app.showToast(s.report.needsName);
      app.go('profile', 'settings');
      return;
    }
    const d = app.derived!;
    app.openReport(report(app.chartProfile!, d.chart, d.nums, d.sky, cardsIn(c), app.now, c));
  };
}

/** Everything the Today screen derives for the day: greeting, horoscope, card of the day and the readings an intention can connect to. */
export function useTodayModel() {
  const app = useApp();
  const s = useStrings();
  const c = useContent();
  const t = s.today;
  const p = app.chartProfile!,
    { chart, sky, nums } = app.derived!,
    now = app.now;
  const first = p.name.split(' ')[0] || '';
  const home = horoscope(chart.sun.signIdx, 'daily', now, sky.moon.signIdx, c);
  const hour = now.getHours();
  const greeting = fill(hour < 12 ? t.morning : hour < 18 ? t.afternoon : t.evening, { name: first }).replace(/,\s*\./, '.');
  const dateLabel = now.toLocaleDateString(c.locale, { weekday: 'long', month: 'long', day: 'numeric' });

  const seed = `${p.name}|${now.toDateString()}|cod`;
  const cards = cardsIn(c);
  const drawn = drawCards(cards, seed, 1);
  const cd = drawn[0];
  const draw = recordDraw(drawn, cards.length, seed, ['Card of the day']);
  const cod = {
    name: cd.card.name,
    orientation: cd.reversed ? s.common.reversed : s.common.upright,
    meaning: cd.reversed ? cd.card.reversed : cd.card.upright,
  };

  // Today's readings, as references an intention can connect to.
  const day = todayIso(now);
  const horoRef: ReadingRef = { kind: 'horoscope', sign: chart.sun.signIdx, period: 'daily', date: day };
  const codRef: ReadingRef = { kind: 'card_of_day', card: cd.card.id, reversed: cd.reversed, date: day };
  const todayRefs: ReadingRef[] = [
    horoRef,
    codRef,
    { kind: 'numerology', number: 'personalDay', value: nums.personalDay, date: day },
    ...(sky.phaseIdx % 2 === 0 ? [{ kind: 'lunation' as const, phase: sky.phaseIdx as 0 | 2 | 4 | 6, sign: sky.moon.signIdx, date: day }] : []),
  ];
  const candidates: Candidate[] = todayRefs.map(ref => ({ ref, themes: refThemes(ref) }));
  return { chart, sky, nums, hour, greeting, dateLabel, home, cd, draw, cod, horoRef, codRef, candidates };
}

export type TodayModel = ReturnType<typeof useTodayModel>;
