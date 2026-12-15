// How two Life Path numbers relate, with the score shown for that relation. No dependencies, so
// the website's share pages use the same rule as the app (numCompat in atlas.ts).

export type NumCompatKind = 'mirror' | 'natural' | 'complementary' | 'growth';

export function numCompatKind(a: number, b: number): { kind: NumCompatKind; score: number } {
  const base = (n: number): number => n === 11 ? 2 : n === 22 ? 4 : n === 33 ? 6 : n;
  const x = base(a), y = base(b);
  const group = (n: number): number => [1,5,7].includes(n) ? 0 : [2,4,8].includes(n) ? 1 : 2;
  const good = ['1-3','1-9','2-6','2-9','3-5','4-6','4-7','5-7','6-9','1-5','8-4'];
  if (x === y) return { kind: 'mirror', score: 84 };
  if (group(x) === group(y)) return { kind: 'natural', score: 90 };
  if (good.includes([x,y].sort().join('-')) || good.includes([y,x].join('-'))) return { kind: 'complementary', score: 74 };
  return { kind: 'growth', score: 56 };
}
