// Lucky numbers: six different numbers from 1 to 49 for one person and one day, made only from
// the numerology numbers already calculated (engine/atlas.ts) and the day of the month.
//
//   1  Personal Day
//   2  Life Path × Personal Day
//   3  Personal Month × day of the month
//   4  Expression × day of the month        (without a name: Birthday × day of the month)
//   5  Soul Urge × Personal Day             (without a name: Personal Year × Personal Day)
//   6  all the core numbers added together + day of the month
//
// A result above 49 counts on from 1 again. A repeat, in the order above, moves on by nine (one
// numerology cycle) until it is free; 9 and 49 share no factor, so every number can be reached.
// The same person and day always give the same six.
import type { NumberKey, Numbers } from './atlas';
import { collect, makeEvidence, type EvidenceMap } from './records';

export const LUCKY_COUNT = 6;
export const LUCKY_MAX = 49;
/** How far a repeated number moves on. */
export const LUCKY_STEP = 9;

/** One of the person's numbers, the sum of their core numbers, or the day of the month. */
export interface LuckyPart {
  key: NumberKey | 'core' | 'date';
  value: number;
}

export interface LuckyNumber {
  value: number;
  /** One part, or two joined by `op`. */
  parts: LuckyPart[];
  op: '×' | '+' | null;
  /** The sum or product, before it is brought into 1 to 49 and made different from the others. */
  result: number;
  evidenceId: string;
}

export interface LuckyNumbers {
  /** Lowest first. */
  items: LuckyNumber[];
  evidence: EvidenceMap;
}

/** Counts on from 1 again after LUCKY_MAX. */
const wrap = (n: number): number => ((n - 1) % LUCKY_MAX) + 1;

export function luckyNumbers(nums: Pick<Numbers, NumberKey | 'record'>): LuckyNumbers {
  const date: LuckyPart = { key: 'date', value: Number(nums.record.referenceDate.slice(8, 10)) };
  const part = (key: NumberKey): LuckyPart => ({ key, value: nums[key] });
  /** A name number, or its stand-in when the profile has no name (the number is then 0). */
  const named = (key: NumberKey, other: NumberKey): LuckyPart => part(nums[key] > 0 ? key : other);
  const day = part('personalDay');
  const core: LuckyPart = { key: 'core', value: nums.lifePath + nums.expression + nums.soulUrge + nums.personality + nums.birthday };
  const plan: Pick<LuckyNumber, 'parts' | 'op'>[] = [
    { parts: [day], op: null },
    { parts: [part('lifePath'), day], op: '×' },
    { parts: [part('personalMonth'), date], op: '×' },
    { parts: [named('expression', 'birthday'), date], op: '×' },
    { parts: [named('soulUrge', 'personalYear'), day], op: '×' },
    { parts: [core, date], op: '+' },
  ];

  const taken = new Set<number>();
  const made = plan.map(({ parts, op }) => {
    const [a, b] = parts.map(p => p.value);
    const result = op === '×' ? a * b : op === '+' ? a + b : a;
    let value = wrap(result);
    while (taken.has(value)) value = wrap(value + LUCKY_STEP);
    taken.add(value);
    const sum = parts.map(p => `${p.key} ${p.value}`).join(` ${op} `);
    const ev = makeEvidence(nums.record.id, 'number', 'lucky', `${sum} = ${result}; ${value}`);
    return { item: { value, parts, op, result, evidenceId: ev.id }, ev };
  });
  return {
    items: made.map(m => m.item).sort((a, b) => a.value - b.value),
    evidence: collect(...made.map(m => m.ev)),
  };
}
