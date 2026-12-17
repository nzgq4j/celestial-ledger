// The energy calendar: for a day, week, month or year, the numerology cycle number, the Western sky
// (Moon sign and phase, lunations, the Sun's and slow planets' signs) and the Eastern calendar
// (day pillar, solar month, lunar year). Everything here is calculated; the reading text is chosen in
// the screens from the content packs. Themes are symbolic and for reflection.
import { dayPillar, easternYear, relation, solarMonth, type EasternYear, type Pillar, type Relation, type SolarMonth } from './eastern';
import { longitude, moonElongation, nextMoonPhase } from './ephemeris';
import { reduce } from './atlas';

export type EnergyScope = 'day' | 'week' | 'month' | 'year';
/** New Moon, First Quarter, Full Moon, Last Quarter: their index in the eight phases. */
export type Lunation = { phaseIdx: 0 | 2 | 4 | 6; date: string; signIdx: number };

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s: string, h = 12): Date => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, h); };
export const addDays = (s: string, n: number): string => { const d = fromIso(s); d.setDate(d.getDate() + n); return isoDate(d); };
const signOf = (lon: number) => Math.floor(lon / 30) % 12;

/** Numerology cycles for a date: personal (from the birth date) or universal (from the date alone). */
export function cycles(date: string, birthDate: string | null): { year: number; month: number; day: number; personal: boolean } {
  const [y, m, d] = date.split('-').map(Number);
  let yr: number;
  if (birthDate) {
    const [, bm, bd] = birthDate.split('-').map(Number);
    yr = reduce(reduce(bm, false) + reduce(bd, false) + reduce(y, false), false);
  } else {
    yr = reduce(y, false);
  }
  const mo = reduce(yr + m, false);
  return { year: yr, month: mo, day: reduce(mo + d, false), personal: birthDate !== null };
}

export interface DayEnergy {
  date: string;
  number: number;
  personal: boolean;
  /** The Moon at local noon. */
  moon: { signIdx: number; phaseIdx: number; illum: number; waxing: boolean };
  /** A New, Full or quarter Moon during this local day. */
  lunation: Lunation | null;
  sunSignIdx: number;
  pillar: Pillar;
  /** The day's animal and the birth animal, when there is a birth date. */
  relation: Relation | null;
}

export interface Birth { date: string; /** branch of the lunar birth year */ branch: number }
export const birthOf = (date: string | null): Birth | null => (date ? { date, branch: easternYear(date).branch } : null);

function lunationsBetween(start: Date, end: Date): Lunation[] {
  const out: Lunation[] = [];
  for (const phaseIdx of [0, 2, 4, 6] as const) {
    let t = start;
    for (;;) {
      const hit = nextMoonPhase(phaseIdx * 45, t, (end.getTime() - t.getTime()) / 86_400_000);
      if (!hit || hit >= end) break;
      out.push({ phaseIdx, date: isoDate(hit), signIdx: signOf(longitude('moon', hit)) });
      t = new Date(hit.getTime() + 86_400_000);
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export function dayEnergy(date: string, birth: Birth | null, lunations?: Lunation[]): DayEnergy {
  const noon = fromIso(date);
  const elong = moonElongation(noon);
  const p = dayPillar(date);
  const list = lunations ?? lunationsBetween(fromIso(date, 0), fromIso(addDays(date, 1), 0));
  return {
    date,
    number: cycles(date, birth?.date ?? null).day,
    personal: birth !== null,
    moon: {
      signIdx: signOf(longitude('moon', noon)),
      phaseIdx: Math.floor((elong / 360) * 8 + 0.5) % 8,
      illum: (1 - Math.cos((elong * Math.PI) / 180)) / 2,
      waxing: elong < 180,
    },
    lunation: list.find(l => l.date === date) ?? null,
    sunSignIdx: signOf(longitude('sun', noon)),
    pillar: p,
    relation: birth ? relation(p.branch, birth.branch) : null,
  };
}

/** Monday of the week containing `date`. */
export const weekStart = (date: string): string => addDays(date, -((fromIso(date).getDay() + 6) % 7));

export interface WeekEnergy { start: string; days: DayEnergy[]; lunations: Lunation[]; moonSigns: number[] }

export function weekEnergy(date: string, birth: Birth | null): WeekEnergy {
  const start = weekStart(date);
  const lunations = lunationsBetween(fromIso(start, 0), fromIso(addDays(start, 7), 0));
  const days = Array.from({ length: 7 }, (_, i) => dayEnergy(addDays(start, i), birth, lunations));
  const moonSigns = days.map(d => d.moon.signIdx).filter((s, i, a) => a.indexOf(s) === i);
  return { start, days, lunations, moonSigns };
}

export interface SignChange { signIdx: number; from: string }

function signChanges(body: 'sun' | 'jupiter' | 'saturn', dates: string[]): SignChange[] {
  const out: SignChange[] = [];
  for (const d of dates) {
    const s = signOf(longitude(body, fromIso(d)));
    if (!out.length || out[out.length - 1].signIdx !== s) out.push({ signIdx: s, from: d });
  }
  return out;
}

export interface MonthEnergy {
  year: number;
  month: number;
  number: number;
  personal: boolean;
  days: DayEnergy[];
  lunations: Lunation[];
  sunSigns: SignChange[];
  /** Solar months that touch this calendar month, with the date each begins (first day if earlier). */
  solarMonths: (SolarMonth & { from: string })[];
}

export function monthEnergy(year: number, month: number, birth: Birth | null): MonthEnergy {
  const first = `${year}-${pad(month)}-01`;
  const count = new Date(year, month, 0).getDate();
  const dates = Array.from({ length: count }, (_, i) => addDays(first, i));
  const lunations = lunationsBetween(fromIso(first, 0), fromIso(addDays(first, count), 0));
  const solarMonths: MonthEnergy['solarMonths'] = [];
  for (const d of dates) {
    const sm = solarMonth(d);
    if (!solarMonths.length || solarMonths[solarMonths.length - 1].branch !== sm.branch) solarMonths.push({ ...sm, from: d });
  }
  return {
    year, month,
    number: cycles(first, birth?.date ?? null).month,
    personal: birth !== null,
    days: dates.map(d => dayEnergy(d, birth, lunations)),
    lunations,
    sunSigns: signChanges('sun', dates),
    solarMonths,
  };
}

export interface YearEnergy {
  year: number;
  number: number;
  personal: boolean;
  /** The lunar year that begins in this calendar year. */
  eastern: EasternYear;
  relation: Relation | null;
  jupiter: SignChange[];
  saturn: SignChange[];
  months: { month: number; number: number }[];
}

export function yearEnergy(year: number, birth: Birth | null): YearEnergy {
  const first = `${year}-01-01`;
  const days = new Date(year, 1, 29).getDate() === 29 ? 366 : 365;
  const dates = Array.from({ length: days }, (_, i) => addDays(first, i));
  const eastern = easternYear(`${year}-12-31`);
  return {
    year,
    number: cycles(first, birth?.date ?? null).year,
    personal: birth !== null,
    eastern,
    relation: birth ? relation(eastern.branch, birth.branch) : null,
    jupiter: signChanges('jupiter', dates),
    saturn: signChanges('saturn', dates),
    months: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, number: cycles(`${year}-${pad(i + 1)}-01`, birth?.date ?? null).month })),
  };
}
