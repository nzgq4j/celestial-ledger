// Numerology reduction and the Personal Year, Month and Day cycles, with no dependencies, so
// the app (engine/atlas.ts, engine/energy.ts) and the public Personal Year calculator
// (src/campaigns/calculator.ts, compiled into the website's static pages) use the same code.
//
// Convention (docs/editorial/methodology-facts.md): digits are summed until one digit remains.
// `reduce(n)` keeps 11, 22 and 33 as master numbers (Life Path and the name numbers);
// the cycles always use `reduce(n, false)`, so a Personal Year, Month or Day is 1 to 9.
// The Personal Year follows the calendar year, from 1 January.

const digits = (n: number): number => String(n).split('').reduce((s, d) => s + +d, 0);

export const reduce = (n: number, master = true): number => {
  while (n > 9 && !(master && (n === 11 || n === 22 || n === 33))) n = digits(n);
  return n;
};

/** The Universal Year: the calendar year's digits, reduced to 1 to 9. */
export const universalYear = (year: number): number => reduce(year, false);

/** Personal Year for a birth month and day in a calendar year: month, day and year each reduced, summed and reduced. */
export const personalYear = (birthMonth: number, birthDay: number, year: number): number =>
  reduce(reduce(birthMonth, false) + reduce(birthDay, false) + reduce(year, false), false);

/** Personal Month: the Personal Year plus the calendar month (1 to 12), reduced. */
export const personalMonth = (py: number, month: number): number => reduce(py + month, false);

/** Personal Day: the Personal Month plus the day of the month, reduced. */
export const personalDay = (pm: number, day: number): number => reduce(pm + day, false);

/** Days in a month of a year (Gregorian). February 29 is valid only in leap years. */
export const daysInMonth = (month: number, year: number): number => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** A birth month and day are valid if the day exists in that month in some year (so 29 February is allowed). */
export const validBirthMonthDay = (month: number, day: number): boolean =>
  Number.isInteger(month) && Number.isInteger(day) && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(month, 2000);

/** Each step of a Personal Year calculation, for showing the working. */
export interface PersonalYearSteps {
  month: { value: number; reduced: number };
  day: { value: number; reduced: number };
  year: { value: number; sum: number; reduced: number };
  total: number;
  personalYear: number;
}

/** The digit sum of a number, one step (used to show 2+0+2+7 = 11 before it reduces to 2). */
export const digitSum = digits;

export function personalYearSteps(birthMonth: number, birthDay: number, year: number): PersonalYearSteps {
  const m = reduce(birthMonth, false);
  const d = reduce(birthDay, false);
  const y = reduce(year, false);
  const total = m + d + y;
  return {
    month: { value: birthMonth, reduced: m },
    day: { value: birthDay, reduced: d },
    year: { value: year, sum: digits(year), reduced: y },
    total,
    personalYear: reduce(total, false),
  };
}
