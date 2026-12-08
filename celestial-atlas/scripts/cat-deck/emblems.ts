// The four Whimsical Cats suit emblems, drawn centred on (x, y) at scale s.
//   Wands      cat-toy wands: a twig with a ribbon and a dangling feather
//   Cups       rose-banded teacups on saucers with a curl of steam
//   Swords     slim swords with a butter hilt and a ball-of-yarn pommel
//   Pentacles  golden coins stamped with a star and a paw print
import { C, INK_W, n, paw, poly, starPoints } from './lib.ts';

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

const S = `stroke="${C.ink}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" stroke-width="${INK_W}"`;

export function emblem(suit: Suit, x: number, y: number, s: number, rot = 0): string {
  const body = { wands, cups, swords, pentacles }[suit]();
  return `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${rot})` : ''} scale(${n(s)})">${body}</g>`;
}

/** Emblem heights at scale 1, for laying out pips. */
export const EMBLEM_H: Record<Suit, number> = { wands: 66, cups: 40, swords: 66, pentacles: 40 };

function wands(): string {
  return `<path d="M-2.6 32 L-1.8 -30 Q0 -33 1.8 -30 L2.6 32 Q0 34 -2.6 32 Z" fill="${C.wood}" ${S}/>
<path d="M-2 10 L-8 4 M2 -8 L8 -14" ${S} fill="none"/>
<ellipse cx="-9" cy="3" rx="3.4" ry="1.8" fill="${C.sage}" transform="rotate(30 -9 3)" ${S}/>
<path d="M-2.6 20 H2.6 V25 H-2.6 Z" fill="${C.rose}" ${S}/>
<path d="M2.6 22 q6 2 5 8 M2.6 23 q3 5 -1 9" fill="none" stroke="${C.rose}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M1 -31 Q10 -28 12 -18" fill="none" stroke="${C.ink}" stroke-width="0.9" vector-effect="non-scaling-stroke"/>
<path d="M12 -18 Q19 -10 14 2 Q9 -8 12 -18 Z" fill="${C.blush}" ${S}/>
<path d="M12.5 -16 L13.6 -1" stroke="${C.roseDeep}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
<circle cx="0" cy="-32" r="3" fill="${C.butter}" ${S}/>`;
}

function cups(): string {
  return `<path d="M13 -12 Q24 -12 22 -3 Q20 4 11 2" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M13 -12 Q24 -12 22 -3 Q20 4 11 2" fill="none" stroke="${C.cream}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-15 -14 H15 Q15 4 4 9 H-4 Q-15 4 -15 -14 Z" fill="${C.cream}" ${S}/>
<path d="M-14.6 -8 H14.6" stroke="${C.rose}" stroke-width="3"/>
<circle cx="0" cy="0" r="2.4" fill="${C.rose}"/>
<ellipse cx="0" cy="-14" rx="15" ry="3" fill="${C.ginger}" ${S}/>
<ellipse cx="0" cy="12" rx="20" ry="4.5" fill="${C.sky}" ${S}/>
<ellipse cx="0" cy="10.5" rx="7" ry="1.6" fill="${C.cream}" ${S}/>
<path d="M-4 -20 q-4 -5 0 -9 q4 -4 0 -8 M5 -20 q-3 -4 0 -7" fill="none" stroke="${C.inkSoft}" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>`;
}

function swords(): string {
  return `<g transform="translate(0 14)"><path d="M-3 -12 L-3 -46 L0 -54 L3 -46 L3 -12 Z" fill="#e6ebf1" ${S}/>
<path d="M0 -14 V-50" stroke="#b8c2cf" stroke-width="1" vector-effect="non-scaling-stroke"/>
<path d="M-13 -14 Q-13 -9 -8 -9 H8 Q13 -9 13 -14 Q8 -12 0 -12 Q-8 -12 -13 -14 Z" fill="${C.butter}" ${S}/>
<path d="M-2.4 -9 H2.4 V1 H-2.4 Z" fill="${C.rose}" ${S}/>
<circle cx="0" cy="6" r="5.2" fill="${C.lilac}" ${S}/>
<path d="M-4 4 Q0 8 4 4 M-4.6 7 Q0 10 4.6 7 M-2 1.4 Q2 3 3 9" fill="none" stroke="${C.lilacDeep}" stroke-width="0.9"/>
<path d="M4 8 q6 4 3 10" fill="none" stroke="${C.lilacDeep}" stroke-width="1.2" stroke-linecap="round"/></g>`;
}

function pentacles(): string {
  let dots = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    dots += `<circle cx="${n(Math.cos(a) * 15.6)}" cy="${n(Math.sin(a) * 15.6)}" r="0.9"/>`;
  }
  return `<circle r="18.5" fill="${C.butter}" ${S}/>
<circle r="13.5" fill="#f7e3a8" stroke="${C.butterDeep}" stroke-width="1"/>
<g fill="${C.butterDeep}">${dots}</g>
<path d="${poly(starPoints(0, 0, 12.5, 5.2, 5), true)}" fill="none" stroke="${C.roseDeep}" stroke-width="1.1" stroke-linejoin="round"/>
${paw(0, 0.4, 0.95, C.ink)}`;
}

const L = 102;
const R = 198;
const M = 150;

/** Emblem centres for 2–10 pips inside the picture area. */
export function pipLayout(count: number): [number, number][] {
  const col = (x: number, ys: number[]) => ys.map((y) => [x, y] as [number, number]);
  switch (count) {
    case 2:
      return col(M, [128, 272]);
    case 3:
      return col(M, [104, 198, 292]);
    case 4:
      return [...col(L, [124, 274]), ...col(R, [124, 274])];
    case 5:
      return [...col(L, [112, 286]), ...col(R, [112, 286]), [M, 199]];
    case 6:
      return [...col(L, [104, 198, 292]), ...col(R, [104, 198, 292])];
    case 7:
      return [...col(L, [104, 210, 304]), ...col(R, [104, 210, 304]), [M, 156]];
    case 8:
      return [...col(L, [98, 176, 254, 322]), ...col(R, [98, 176, 254, 322])];
    case 9:
      return [...col(L, [96, 172, 248, 324]), ...col(R, [96, 172, 248, 324]), [M, 210]];
    case 10:
      return [...col(L, [94, 170, 246, 322]), ...col(R, [94, 170, 246, 322]), [M, 132], [M, 284]];
    default:
      return [[M, 200]];
  }
}

/** Pip scale so tall emblems fit their row spacing. */
export function pipScale(suit: Suit, count: number): number {
  const spacing = count >= 8 ? 74 : 92;
  return Math.min(suit === 'pentacles' || suit === 'cups' ? 1.3 : 1.1, (spacing - 10) / EMBLEM_H[suit]);
}

/** Small badge marking the suit on court cards. */
export function suitMark(suit: Suit, x: number, y: number): string {
  return `<g><circle cx="${n(x)}" cy="${n(y)}" r="13" fill="${C.cream}" stroke="${C.ink}" stroke-width="${INK_W}"/>${emblem(suit, x, y + (suit === 'swords' ? -2 : suit === 'cups' ? 1 : 0), suit === 'pentacles' ? 0.55 : suit === 'cups' ? 0.48 : 0.32)}</g>`;
}
