// Eastern (Chinese) calendar facts, calculated with astronomy-engine: the Lunar New Year, the year's
// animal and element, the solar month and the day pillar. The conventions are documented in
// docs/energy/eastern-calendar.md; golden fixtures are in eastern.test.ts.
import { SearchMoonPhase, SearchSunLongitude } from 'astronomy-engine';
import { longitude, normalize } from './ephemeris';

/** Earthly branches in order, starting with the Rat. */
export const ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'] as const;
export type Animal = (typeof ANIMALS)[number];
export const ELEMENTS5 = ['wood', 'fire', 'earth', 'metal', 'water'] as const;
export type Element5 = (typeof ELEMENTS5)[number];

/** Chinese characters for the twelve animals (the zodiac names, not the branch names). */
export const ANIMAL_HAN: Record<Animal, string> = {
  rat: '鼠', ox: '牛', tiger: '虎', rabbit: '兔', dragon: '龍', snake: '蛇', horse: '馬', goat: '羊', monkey: '猴', rooster: '雞', dog: '狗', pig: '豬',
};
export const STEMS_HAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const BRANCHES_HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

/** Element of a heavenly stem: two stems (yang, then yin) per element. */
export const stemElement = (stem: number): Element5 => ELEMENTS5[Math.floor(stem / 2)];
export const stemYang = (stem: number): boolean => stem % 2 === 0;
/** The element native to each branch. */
const BRANCH_ELEMENT: Element5[] = ['water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water'];
export const branchElement = (branch: number): Element5 => BRANCH_ELEMENT[branch];

const DAY = 86_400_000;
/** Calendar boundaries use China Standard Time (UTC+8) from 1929, and Beijing local mean time (116°25′ E) before. */
const CST_FROM = Date.UTC(1929, 0, 1);
const chinaOffset = (d: Date): number => (d.getTime() >= CST_FROM ? 8 * 3_600_000 : ((116 + 25 / 60) / 15) * 3_600_000);
const chinaDate = (d: Date): string => new Date(d.getTime() + chinaOffset(d)).toISOString().slice(0, 10);

function nextNewMoon(after: Date): Date {
  const t = SearchMoonPhase(0, after, 40);
  if (!t) throw new Error('No new moon found');
  return t.date;
}

function sunAt(lon: number, from: Date): Date {
  const t = SearchSunLongitude(lon, from, 400);
  if (!t) throw new Error('No solar term found');
  return t.date;
}

const lnyCache = new Map<number, string>();

/**
 * The date (YYYY-MM-DD, China time) of the Lunar New Year that falls in Gregorian year `year`.
 * Month 11 is the lunar month containing the December solstice. Month 1 starts at the second new moon
 * after it, or the third when a leap month (the first month with no major solar term, in a year of
 * 13 months) falls before it.
 */
export function lunarNewYear(year: number): string {
  const hit = lnyCache.get(year);
  if (hit) return hit;
  const s1 = sunAt(270, new Date(Date.UTC(year - 1, 11, 1)));
  const s2 = sunAt(270, new Date(Date.UTC(year, 11, 1)));
  // Month starts from month 11 of the previous year to month 11 of this year.
  let m = nextNewMoon(new Date(s1.getTime() - 32 * DAY));
  while (chinaDate(nextNewMoon(new Date(m.getTime() + DAY))) <= chinaDate(s1)) m = nextNewMoon(new Date(m.getTime() + DAY));
  const starts: string[] = [chinaDate(m)];
  for (;;) {
    m = nextNewMoon(new Date(m.getTime() + DAY));
    starts.push(chinaDate(m));
    if (chinaDate(m) > chinaDate(s2)) break; // the end of this year's month 11
  }
  let leap = -1;
  if (starts.length - 2 === 13) {
    // 13 months between the two month-11s: the first month without a major term is the leap month.
    const terms: string[] = [chinaDate(s1)];
    for (let k = 1, from = new Date(s1.getTime() + DAY); k <= 12; k++) { const t = sunAt(normalize(270 + 30 * k), from); terms.push(chinaDate(t)); from = new Date(t.getTime() + DAY); }
    for (let i = 1; i < starts.length - 1 && leap < 0; i++) {
      if (!terms.some(d => d >= starts[i] && d < starts[i + 1])) leap = i;
    }
  }
  const first = leap === 1 || leap === 2 ? 3 : 2;
  const result = starts[first];
  lnyCache.set(year, result);
  return result;
}

export interface EasternYear {
  /** The Gregorian year in which this lunar year began. */
  year: number;
  /** YYYY-MM-DD (China time) of its Lunar New Year. */
  starts: string;
  stem: number;
  branch: number;
  animal: Animal;
  element: Element5;
  yang: boolean;
}

/** The lunar year (animal and element) that contains the civil date `date` (YYYY-MM-DD). */
export function easternYear(date: string): EasternYear {
  let y = Number(date.slice(0, 4));
  if (date < lunarNewYear(y)) y -= 1;
  const stem = (((y - 4) % 10) + 10) % 10, branch = (((y - 4) % 12) + 12) % 12;
  return { year: y, starts: lunarNewYear(y), stem, branch, animal: ANIMALS[branch], element: stemElement(stem), yang: stemYang(stem) };
}

/** The solar month's branch at a moment: the Tiger month begins when the Sun reaches 315° (Lichun). */
export function solarMonthBranch(at: Date): number {
  return (2 + Math.floor(normalize(longitude('sun', at) - 315) / 30)) % 12;
}

export interface Pillar { index: number; stem: number; branch: number; animal: Animal; element: Element5; yang: boolean }

const pillar = (index: number): Pillar => {
  const stem = index % 10, branch = index % 12;
  return { index, stem, branch, animal: ANIMALS[branch], element: stemElement(stem), yang: stemYang(stem) };
};

/** The day pillar of a civil date (YYYY-MM-DD) in the sixty-day cycle; 2000-01-01 is 戊午 (54). */
export function dayPillar(date: string): Pillar {
  const [y, mo, d] = date.split('-').map(Number);
  const jdn = Math.round(Date.UTC(y, mo - 1, d) / DAY) + 2440588; // Julian Day Number at noon
  return pillar((((jdn + 49) % 60) + 60) % 60);
}

export interface SolarMonth { branch: number; animal: Animal; element: Element5 }

/** The solar month at local noon of a civil date. */
export function solarMonth(date: string): SolarMonth {
  const [y, mo, d] = date.split('-').map(Number);
  const branch = solarMonthBranch(new Date(Date.UTC(y, mo - 1, d, 4))); // 12:00 China time
  return { branch, animal: ANIMALS[branch], element: branchElement(branch) };
}

/** Traditional relationships between two branches. */
export type Relation = 'same' | 'secret' | 'trine' | 'clash' | 'neutral';
const SIX_HARMONY: Record<number, number> = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };

export function relation(a: number, b: number): Relation {
  if (a === b) return 'same';
  if (SIX_HARMONY[a] === b) return 'secret';
  if ((a - b + 12) % 4 === 0) return 'trine';
  if ((a - b + 12) % 12 === 6) return 'clash';
  return 'neutral';
}
