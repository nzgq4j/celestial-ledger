// The 56 Minor Arcana of the Traditional deck. Every card is a scene with its
// customary meaning, drawn in-house: aces show the emblem held from a cloud,
// pips 2–10 show people with their emblems, and each suit has four court
// cards (Page, Knight, Queen, King).
import { dog, horse, saddle } from '../comic-deck/lib.ts';
import { cup, pentacle, sword, wand, type Suit } from './emblems.ts';
import {
  bush,
  C,
  card,
  castle,
  cloud,
  cloudHand,
  crescent,
  ground,
  HAIR,
  hills,
  ink,
  lily,
  mountains,
  n,
  person,
  poly,
  rain,
  rose,
  shade,
  SKIN,
  sky,
  starShape,
  sun,
  sunflower,
  throne,
  town,
  tree,
  wall,
  water,
  type Person,
} from './lib.ts';
import { lemniscate, scales } from './majors.ts';

const ROMAN = ['', '', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const RANKS = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];
const SUIT_NAME: Record<Suit, string> = { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' };

/* ---------- Small props ---------- */

const grip = (x: number, y: number, skin: string = SKIN[0], r = 6) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${skin}" ${ink(1.4)}/>`;

function land(skyCol: string, horizon: number, groundCol: string = C.sage, seed = 3, mtn = ''): string {
  return sky(skyCol, horizon) + (mtn ? mountains(horizon, mtn, seed, 4, 80) : '') + hills(horizon, C.green, seed, 16) + ground(horizon + 14, groundCol, true, seed);
}

function boat(x: number, y: number, w: number, fill: string = C.brown): string {
  return `<path d="M${n(x - w)} ${n(y)} H${n(x + w)} Q${n(x + w * 0.8)} ${n(y + 22)} ${n(x + w * 0.5)} ${n(y + 24)} H${n(x - w * 0.6)} Q${n(x - w * 0.9)} ${n(y + 20)} ${n(x - w)} ${n(y)} Z" fill="${fill}" ${ink()}/>${shade(`M${n(x)} ${n(y + 2)} H${n(x + w * 0.95)} Q${n(x + w * 0.8)} ${n(y + 22)} ${n(x + w * 0.5)} ${n(y + 24)} H${n(x)} Z`, 0.35)}`;
}

function ship(x: number, y: number, s: number): string {
  return `<path d="M${n(x - 16 * s)} ${n(y)} H${n(x + 16 * s)} L${n(x + 10 * s)} ${n(y + 8 * s)} H${n(x - 10 * s)} Z" fill="${C.brown}" ${ink(1.4)}/><path d="M${n(x)} ${n(y)} V${n(y - 26 * s)}" ${ink(1.4)}/><path d="M${n(x + 1)} ${n(y - 24 * s)} Q${n(x + 14 * s)} ${n(y - 14 * s)} ${n(x + 1)} ${n(y - 4 * s)} Z" fill="${C.white}" ${ink(1.2)}/>`;
}

function heart(x: number, y: number, r: number): string {
  return `<path d="M${n(x)} ${n(y + r)} C${n(x - r * 1.6)} ${n(y)} ${n(x - r)} ${n(y - r * 1.2)} ${n(x)} ${n(y - r * 0.4)} C${n(x + r)} ${n(y - r * 1.2)} ${n(x + r * 1.6)} ${n(y)} ${n(x)} ${n(y + r)} Z" fill="${C.red}" ${ink(2.4)}/>${shade(`M${n(x)} ${n(y - r * 0.4)} C${n(x + r)} ${n(y - r * 1.2)} ${n(x + r * 1.6)} ${n(y)} ${n(x)} ${n(y + r)} Z`, 0.35)}`;
}

function tent(x: number, base: number, s: number, fill: string): string {
  return `<path d="${poly([[x - 24 * s, base], [x, base - 34 * s], [x + 24 * s, base]], true)}" fill="${fill}" ${ink(1.6)}/><path d="M${n(x)} ${n(base - 34 * s)} V${n(base - 42 * s)}" ${ink(1.4)}/><path d="M${n(x)} ${n(base - 42 * s)} l8 3 l-8 3" fill="${C.brick}" ${ink(1)}/><path d="${poly([[x - 6 * s, base], [x, base - 18 * s], [x + 6 * s, base]], true)}" fill="${C.ink}"/>`;
}

function bird(x: number, y: number, s: number, fill: string = C.ink): string {
  return `<path d="M${n(x - 10 * s)} ${n(y)} q${n(5 * s)} ${n(-6 * s)} ${n(10 * s)} 0 q${n(5 * s)} ${n(-6 * s)} ${n(10 * s)} 0" fill="none" stroke="${fill}" stroke-width="${n(2 * s)}"/>`;
}

function rainbow(cx: number, cy: number, r: number): string {
  return [C.red, C.orange, C.yellow, C.green, C.blue].map((col, i) => `<path d="M${n(cx - r + i * 7)} ${n(cy)} A${n(r - i * 7)} ${n(r - i * 7)} 0 0 1 ${n(cx + r - i * 7)} ${n(cy)}" fill="none" stroke="${col}" stroke-width="7"/>`).join('') + `<path d="M${n(cx - r - 3.5)} ${n(cy)} A${n(r + 3.5)} ${n(r + 3.5)} 0 0 1 ${n(cx + r + 3.5)} ${n(cy)} M${n(cx - r + 31.5)} ${n(cy)} A${n(r - 31.5)} ${n(r - 31.5)} 0 0 1 ${n(cx + r - 31.5)} ${n(cy)}" fill="none" ${ink(1.6)}/>`;
}

function cat(x: number, g: number, s: number): string {
  return `<path d="M${n(x - 12 * s)} ${n(g)} Q${n(x - 16 * s)} ${n(g - 26 * s)} ${n(x - 4 * s)} ${n(g - 30 * s)} L${n(x - 8 * s)} ${n(g - 44 * s)} L${n(x)} ${n(g - 38 * s)} L${n(x + 8 * s)} ${n(g - 44 * s)} L${n(x + 6 * s)} ${n(g - 30 * s)} Q${n(x + 16 * s)} ${n(g - 26 * s)} ${n(x + 12 * s)} ${n(g)} Z" fill="${C.ink}" ${ink(1.4)}/><path d="M${n(x + 12 * s)} ${n(g - 2)} q${n(14 * s)} 0 ${n(10 * s)} ${n(-16 * s)}" fill="none" ${ink(3)}/><circle cx="${n(x - 3 * s)}" cy="${n(g - 34 * s)}" r="${n(1.6 * s)}" fill="${C.yellow}"/><circle cx="${n(x + 3 * s)}" cy="${n(g - 34 * s)}" r="${n(1.6 * s)}" fill="${C.yellow}"/>`;
}

function rabbit(x: number, g: number, s: number): string {
  return `<ellipse cx="${n(x)}" cy="${n(g - 9 * s)}" rx="${n(14 * s)}" ry="${n(9 * s)}" fill="${C.stone}" ${ink(1.4)}/><circle cx="${n(x + 12 * s)}" cy="${n(g - 16 * s)}" r="${n(6 * s)}" fill="${C.stone}" ${ink(1.4)}/><path d="M${n(x + 10 * s)} ${n(g - 20 * s)} l${n(-4 * s)} ${n(-12 * s)} l${n(5 * s)} ${n(10 * s)} M${n(x + 14 * s)} ${n(g - 21 * s)} l${n(2 * s)} ${n(-12 * s)} l${n(1 * s)} ${n(12 * s)}" fill="${C.stone}" ${ink(1.2)}/><circle cx="${n(x + 14 * s)}" cy="${n(g - 17 * s)}" r="1.2" fill="${C.ink}"/>`;
}

function pyramid(x: number, base: number, s: number): string {
  return `<path d="${poly([[x - 30 * s, base], [x, base - 34 * s], [x + 30 * s, base]], true)}" fill="${C.mustard}" ${ink(1.6)}/>${shade(poly([[x, base - 34 * s], [x + 30 * s, base], [x, base]], true), 0.4)}`;
}

function grapes(x: number, y: number, s: number): string {
  let out = '';
  for (let r = 0; r < 4; r++) for (let i = 0; i <= 3 - r; i++) out += `<circle cx="${n(x + (i - (3 - r) / 2) * 6 * s)}" cy="${n(y + r * 5.4 * s)}" r="${n(3.4 * s)}" fill="${C.purple}" ${ink(0.9)}/>`;
  return out + `<path d="M${n(x)} ${n(y - 4 * s)} q${n(6 * s)} ${n(-6 * s)} ${n(12 * s)} ${n(-4 * s)}" fill="${C.green}" ${ink(1)}/>`;
}

function arch(x: number, base: number, w: number, h: number, fill: string = C.stone): string {
  return `<path d="M${n(x - w / 2 - 16)} ${n(base)} V${n(base - h + w / 2)} A${n(w / 2 + 16)} ${n(w / 2 + 16)} 0 0 1 ${n(x + w / 2 + 16)} ${n(base - h + w / 2)} V${n(base)} H${n(x + w / 2)} V${n(base - h + w / 2)} A${n(w / 2)} ${n(w / 2)} 0 0 0 ${n(x - w / 2)} ${n(base - h + w / 2)} V${n(base)} Z" fill="${fill}" ${ink()}/>${shade(`M${n(x + w / 2)} ${n(base - h + w / 2)} V${n(base)} H${n(x + w / 2 + 16)} V${n(base - h + w / 2)} Z`, 0.4)}`;
}

/** A cup lying on its side, spilt. */
const spilt = (x: number, y: number, s: number, deg: number) => `<g transform="rotate(${deg} ${n(x)} ${n(y)})">${cup(x, y, s)}</g>`;

/* ---------- Court cards ---------- */

interface CourtArt {
  scene: string;
  figure: Partial<Person>;
  extra?: string;
}

function courtFigure(suit: Suit, rank: number, art: CourtArt): string {
  const base: Person = { x: 150, y: 400, h: 290, robe: C.blue, skin: SKIN[0], hair: HAIR[1] };
  const f = { ...base, ...art.figure } as Person;
  if (rank === 11) {
    // Knight on horseback.
    const hs = 1.55;
    return art.scene + horse(140, 404, hs, (art.figure as { coat?: string }).coat ?? C.white, C.greyPale, 1) + saddle(140, 404, hs, f.mantle ?? C.brick, 1) + person({ ...f, x: 134, y: 404 - 70 * hs + 0.3 * 170, h: 170, pose: 'ride' }) + (art.extra ?? '');
  }
  if (rank === 12 || rank === 13) {
    const seat = throne(150, 404, 300, (art.figure as { throne?: string }).throne ?? C.stone, C.mustard);
    return art.scene + seat + person({ ...f, x: 150, y: 404, h: 300, pose: 'sit' }) + (art.extra ?? '');
  }
  return art.scene + person({ ...f, x: f.x ?? 150, y: 404, h: 280 }) + (art.extra ?? '');
}

/* ---------- The suits ---------- */

type Draw = () => string;

const WANDS: Draw[] = [
  // Ace: a sprouting wand held from a cloud, a castle on the hill.
  () => land(C.yellow, 320, C.sage, 31) + castle(222, 322, 0.8) + wand(140, 390, 140, 60, 12, 5) + cloudHand(140, 230, 1, false),
  // Two: on the battlements, a globe in one hand, the world before him.
  () =>
    sky(C.yellow, 260) + water(240, C.blue, 300) + hills(270, C.green, 4, 14) + ground(290, C.sage) +
    person({ x: 140, y: 414, h: 300, robe: C.brick, mantle: C.brown, head: 'hat', headColor: C.brick, skin: SKIN[1], hair: HAIR[1], beard: HAIR[1], left: [94, 250], right: [184, 246] }) +
    wand(94, 330, 94, 70, 8, 3) + grip(94, 250, SKIN[1]) + `<circle cx="188" cy="236" r="16" fill="${C.blue}" ${ink(2)}/><path d="M176 230 q8 -6 14 2 q6 8 12 0" fill="${C.green}" ${ink(1.2)}/>` +
    wall(318, 414) + wand(238, 340, 238, 76, 8, 3) + `<rect x="228" y="318" width="20" height="10" fill="${C.mustard}" ${ink(1.4)}/>`,
  // Three: watching ships set out from a clifftop.
  () =>
    sky(C.yellow, 250) + water(240, C.mustard, 330) + ship(70, 300, 1.1) + ship(200, 280, 0.9) + mountains(260, C.brick, 6, 3, 40, false) + ground(330, C.brownPale) +
    wand(56, 410, 56, 120, 8, 3) + wand(244, 410, 244, 110, 8, 3) +
    person({ x: 150, y: 404, h: 270, back: true, robe: C.brick, mantle: C.green, hair: HAIR[1], left: [116, 260], right: [184, 236] }) +
    wand(190, 410, 190, 120, 8, 3) + grip(184, 236, HAIR[1]),
  // Four: a garland on four wands, two figures raising bouquets, a castle beyond.
  () =>
    land(C.yellow, 300, C.sage, 14) + castle(150, 290, 1) + `<path d="M18 330 H282" ${ink(1)}/>` +
    person({ x: 126, y: 360, h: 150, robe: C.blue, skin: SKIN[0], hair: HAIR[2], long: true, left: [104, 230], right: [142, 236] }) + rose(104, 224, 7) +
    person({ x: 176, y: 360, h: 150, robe: C.brick, skin: SKIN[1], hair: HAIR[0], left: [160, 236], right: [198, 228] }) + rose(198, 222, 7) +
    [44, 92, 208, 256].map((x) => wand(x, 410, x, 120, 8, 2)).join('') +
    `<path d="M44 132 Q68 160 92 132 M92 140 Q150 180 208 140 M208 132 Q232 160 256 132" fill="none" stroke="${C.ink}" stroke-width="9"/><path d="M44 132 Q68 160 92 132 M92 140 Q150 180 208 140 M208 132 Q232 160 256 132" fill="none" stroke="${C.green}" stroke-width="5"/>${[68, 120, 150, 180, 232].map((x, i) => rose(x, i % 2 ? 158 : 150, 6, i % 2 ? C.red : C.mustard)).join('')}`,
  // Five: five youths sparring with their wands.
  () =>
    land(C.yellow, 330, C.sage, 22) +
    [[50, C.brick], [104, C.blue], [150, C.mustard], [200, C.green], [252, C.white]]
      .map(([x, robe], i) => {
        const xx = x as number;
        const hx = xx + (i % 2 ? -14 : 14);
        const hy = 250 + (i % 3) * 10;
        return person({ x: xx, y: 404, h: 170, tunic: true, robe: robe as string, legs: [C.brown, C.brick, C.blue][i % 3], skin: SKIN[i % 4], hair: HAIR[i % 6], left: [hx - 10, hy + 10], right: [hx + 6, hy] }) + wand(hx - (i % 2 ? -50 : 50), hy + 70, hx + (i % 2 ? -40 : 40), hy - 120, 7, 2) + grip(hx, hy, SKIN[i % 4]);
      })
      .join(''),
  // Six: a rider crowned with laurel, a wreath on his wand, the crowd behind.
  () =>
    land(C.bluePale, 300, C.sage, 9) +
    [40, 70, 230, 260, 200].map((x, i) => wand(x, 414, x + (i % 2 ? 8 : -8), 170, 7, 1)).join('') +
    horse(146, 410, 1.55, C.white, C.greyPale, 1) + saddle(146, 410, 1.55, C.green, 1) +
    person({ x: 140, y: 351, h: 170, pose: 'ride', robe: C.brick, legs: C.brick, skin: SKIN[1], hair: HAIR[1], head: 'wreath', headColor: C.green, right: [176, 250], left: [122, 280] }) +
    wand(176, 330, 176, 110, 8, 1) + grip(176, 250, SKIN[1]) + `<ellipse cx="176" cy="126" rx="16" ry="10" fill="none" stroke="${C.ink}" stroke-width="6"/><ellipse cx="176" cy="126" rx="16" ry="10" fill="none" stroke="${C.green}" stroke-width="3"/>` +
    [40, 70, 230, 260].map((x, i) => `<circle cx="${x}" cy="${396 - (i % 2) * 8}" r="14" fill="${HAIR[i]}" ${ink(1.6)}/>`).join(''),
  // Seven: holding the high ground against six wands rising from below.
  () =>
    sky(C.yellow, 300) + hills(290, C.green, 12, 20) + `<path d="M18 330 Q150 250 282 330 V414 H18 Z" fill="${C.sage}" ${ink()}/>` +
    person({ x: 150, y: 320, h: 230, tunic: true, robe: C.green, mantle: C.mustard, legs: C.brick, skin: SKIN[0], hair: HAIR[1], left: [110, 200], right: [196, 176] }) +
    wand(90, 236, 214, 140, 8, 2) + grip(110, 200) + grip(196, 176) +
    [40, 80, 120, 180, 220, 260].map((x, i) => wand(x, 430, x + (i - 2.5) * 6, 300 - (i % 2) * 14, 7, 1)).join(''),
  // Eight: eight wands in swift flight over a river valley.
  () =>
    land(C.bluePale, 320, C.sage, 18) + castle(230, 322, 0.6) + `<path d="M18 360 Q120 340 160 380 Q200 414 282 400 V414 H18 Z" fill="${C.blue}" ${ink(1.6)}/>` +
    Array.from({ length: 8 }, (_, i) => wand(38 + i * 26, 96 + i * 12, 108 + i * 26, 256 + i * 12, 7, 2)).join(''),
  // Nine: wary and bandaged, leaning on his wand before a row of eight.
  () =>
    land(C.yellow, 330, C.sage, 23) +
    [128, 148, 168, 188, 208, 228, 248, 268].map((x) => wand(x, 414, x, 150, 7, 1)).join('') +
    person({ x: 86, y: 404, h: 270, tunic: true, robe: C.brick, legs: C.brown, skin: SKIN[1], hair: HAIR[3], head: 'band', headColor: C.white, left: [60, 290], right: [108, 250] }) +
    wand(112, 414, 112, 120, 8, 1) + grip(108, 250, SKIN[1]),
  // Ten: bent under a bundle of ten wands, walking toward the town.
  () =>
    land(C.yellow, 320, C.sage, 27) + town(236, 320, 0.9) +
    person({ x: 140, y: 404, h: 250, tunic: true, robe: C.brown, legs: C.brick, skin: SKIN[2], hair: HAIR[0], back: true, left: [128, 240], right: [162, 244] }) +
    Array.from({ length: 10 }, (_, i) => wand(92 + i * 7, 330 - i * 3, 152 + i * 9, 110 + i * 4, 6, 1)).join('') + grip(128, 240, SKIN[2]) + grip(162, 244, SKIN[2]),
  // Page.
  () => courtFigure('wands', 10, { scene: sky(C.yellow, 330) + pyramid(60, 330, 1.2) + pyramid(240, 330, 0.9) + ground(330, C.mustard, false), figure: { tunic: true, robe: C.mustard, mantle: C.brick, legs: C.brick, shoes: C.mustard, head: 'feather', skin: SKIN[0], hair: HAIR[2], left: [120, 240], right: [170, 186] }, extra: wand(170, 404, 170, 70, 9, 3) + grip(170, 186) }),
  // Knight.
  () => courtFigure('wands', 11, { scene: sky(C.yellow, 330) + pyramid(230, 330, 1.1) + ground(330, C.mustard, false), figure: { robe: C.mustard, armour: true, mantle: C.brick, legs: C.greyPale, head: 'helmet', headColor: C.greyPale, skin: SKIN[1], hair: HAIR[1], left: [116, 260], right: [176, 236], coat: C.orange } as Partial<Person>, extra: wand(176, 320, 176, 120, 8, 2) + grip(176, 236, SKIN[1]) }),
  // Queen.
  () => courtFigure('wands', 12, { scene: sky(C.yellow, 330) + ground(330, C.brownPale, false) + sunflower(50, 280, 14, 130) + sunflower(250, 290, 14, 120), figure: { robe: C.mustard, mantle: C.brick, head: 'crown', skin: SKIN[0], hair: HAIR[5], long: true, left: [110, 300], right: [196, 220] }, extra: wand(196, 360, 196, 120, 8, 3) + grip(196, 220) + sunflower(110, 290, 12, 20) + cat(150, 414, 1.1) }),
  // King.
  () => courtFigure('wands', 13, { scene: sky(C.yellow, 330) + ground(330, C.brownPale, false), figure: { robe: C.brick, mantle: C.orange, trim: C.mustard, head: 'crown', skin: SKIN[2], hair: HAIR[3], beard: HAIR[3], left: [110, 300], right: [196, 220] }, extra: wand(196, 380, 196, 110, 9, 3) + grip(196, 220, SKIN[2]) + starShape(70, 360, 14, 6, 8, C.orange, 1.2) + `<path d="M64 384 q20 -6 26 10 q-12 10 -26 -10 Z" fill="${C.orange}" ${ink(1.4)}/>` }),
];

const CUPS: Draw[] = [
  // Ace: a chalice overflowing in five streams into a pool of lilies, a dove above.
  () =>
    sky(C.bluePale, 330) + water(330, C.blue) +
    [96, 118, 182, 204, 150].map((x, i) => `<path d="M${n(150 + (x - 150) * 0.2)} 150 Q${n(x)} 200 ${n(x + (x - 150) * 0.3)} ${330 - (i % 2) * 4}" fill="none" stroke="${C.white}" stroke-width="4"/><path d="M${n(150 + (x - 150) * 0.2)} 150 Q${n(x)} 200 ${n(x + (x - 150) * 0.3)} ${330 - (i % 2) * 4}" fill="none" stroke="${C.blue}" stroke-width="1" opacity="0.6"/>`).join('') +
    cup(150, 160, 2) + cloudHand(146, 210, 1, true) +
    `<path d="M150 90 q-20 -6 -26 -20 q14 2 20 10 q0 -14 6 -22 q6 8 6 22 q6 -8 20 -10 q-6 14 -26 20 Z" fill="${C.white}" ${ink(1.6)}/>` +
    [70, 230, 120].map((x, i) => `<ellipse cx="${x}" cy="${370 + i * 12}" rx="16" ry="5" fill="${C.green}" ${ink(1.2)}/>${lily(x, 350 + i * 12, 0.9)}`).join(''),
  // Two: a pledge exchanged, a winged staff above them.
  () =>
    land(C.bluePale, 300, C.sage, 5) + town(150, 300, 0.8) +
    `<path d="M150 70 V180" ${ink(3)}/><path d="M150 84 q-24 14 0 28 q24 14 0 28 q-24 14 0 28 M150 84 q24 14 0 28 q-24 14 0 28 q24 14 0 28" fill="none" stroke="${C.mustard}" stroke-width="2.4"/><path d="M150 76 q-30 -20 -44 -4 q20 2 44 12 Z M150 76 q30 -20 44 -4 q-20 2 -44 12 Z" fill="${C.white}" ${ink(1.4)}/><circle cx="150" cy="70" r="9" fill="${C.brick}" ${ink(1.4)}/>` +
    person({ x: 96, y: 404, h: 270, tunic: true, robe: C.mustard, mantle: C.brick, legs: C.brick, skin: SKIN[1], hair: HAIR[1], head: 'wreath', headColor: C.green, right: [136, 250] }) +
    person({ x: 204, y: 404, h: 260, robe: C.white, mantle: C.bluePale, skin: SKIN[0], hair: HAIR[2], long: true, head: 'wreath', headColor: C.green, left: [164, 250] }) +
    cup(134, 238, 0.75) + cup(166, 238, 0.75),
  // Three: three friends raise their cups at harvest.
  () =>
    land(C.bluePale, 320, C.sage, 8) +
    [[90, C.brick, SKIN[0], HAIR[2]], [150, C.white, SKIN[2], HAIR[0]], [210, C.mustard, SKIN[1], HAIR[5]]]
      .map(([x, robe, skin, hair], i) => person({ x: x as number, y: 396, h: 250, robe: robe as string, skin: skin as string, hair: hair as string, long: true, head: 'wreath', headColor: C.green, left: [(x as number) - 24, 130 + i * 6], right: [(x as number) + 24, 136] }) + cup((x as number) + (i === 1 ? 0 : i ? -24 : 24) + (i === 1 ? 24 : 0), 118 + i * 4, 0.7))
      .join('') +
    [60, 110, 190, 240].map((x, i) => (i % 2 ? grapes(x, 396, 1) : `<circle cx="${x}" cy="400" r="9" fill="${C.orange}" ${ink(1.4)}/>`)).join(''),
  // Four: weary under a tree, three cups before him, a fourth offered from a cloud.
  () =>
    land(C.bluePale, 300, C.sage, 41) + tree(100, 330, 220, C.green) +
    person({ x: 110, y: 396, h: 260, pose: 'sit', tunic: true, robe: C.green, mantle: C.brick, legs: C.blue, skin: SKIN[1], hair: HAIR[1], left: [130, 274], right: [90, 278] }) +
    [176, 214, 252].map((x) => cup(x, 386, 0.8)).join('') + cup(208, 166, 0.8) + cloudHand(208, 196, 1, true),
  // Five: mourning three spilt cups, two still standing behind.
  () =>
    sky(C.greyPale, 300) + castle(232, 290, 0.8) + water(290, C.blue, 340) + `<path d="M190 300 Q232 270 274 300" fill="none" stroke="${C.ink}" stroke-width="14"/><path d="M190 300 Q232 270 274 300" fill="none" stroke="${C.stone}" stroke-width="10"/>` + ground(336, C.sage) +
    person({ x: 130, y: 404, h: 290, robe: C.ink, mantle: C.ink, head: 'hood', headColor: C.ink, skin: SKIN[0], hair: HAIR[3], grief: true }) +
    spilt(76, 392, 0.8, -100) + spilt(118, 400, 0.8, -80) + spilt(170, 396, 0.8, 100) + `<path d="M60 404 q-10 4 -30 2 M108 410 q-6 4 -22 4 M186 406 q12 4 24 2" fill="none" stroke="${C.red}" stroke-width="3"/>` +
    cup(214, 384, 0.8) + cup(252, 384, 0.8),
  // Six: a child offers a cup of flowers to another in an old courtyard.
  () =>
    sky(C.yellow, 280) + town(80, 280, 1, 3) + wall(260, 300) + ground(300, C.stone, false) +
    person({ x: 108, y: 404, h: 200, tunic: true, robe: C.brick, mantle: C.blue, legs: C.mustard, skin: SKIN[1], hair: HAIR[1], head: 'hat', headColor: C.brick, right: [148, 300] }) +
    person({ x: 194, y: 404, h: 170, robe: C.mustard, skin: SKIN[0], hair: HAIR[2], long: true, left: [160, 304] }) +
    cup(154, 300, 0.7) + rose(154, 278, 6, C.white) +
    [40, 60, 240, 264, 80].map((x, i) => cup(x, i === 4 ? 386 : 370 + (i % 2) * 14, 0.7) + rose(x, i === 4 ? 362 : 346 + (i % 2) * 14, 5, C.white)).join(''),
  // Seven: seven cups of visions floating in the clouds.
  () =>
    sky(C.bluePale) + cloud(150, 220, 3.2, C.white) + cloud(150, 120, 2.6, C.white) +
    [[80, 120], [150, 104], [220, 120], [80, 210], [150, 196], [220, 210], [150, 286]]
      .map(([x, y], i) => {
        const vis = [
          `<circle cx="${x}" cy="${y - 24}" r="9" fill="${SKIN[0]}" ${ink(1.2)}/>`,
          `<path d="M${x - 10} ${y - 18} q10 -24 20 0 Z" fill="${C.white}" ${ink(1.2)}/>`,
          `<path d="M${x - 12} ${y - 16} q6 -12 12 -4 q6 8 12 -6" fill="none" stroke="${C.green}" stroke-width="3"/>`,
          `<rect x="${x - 7}" y="${y - 40}" width="14" height="20" fill="${C.stone}" ${ink(1.2)}/>`,
          `<circle cx="${x - 5}" cy="${y - 26}" r="4" fill="${C.mustard}" ${ink(1)}/><circle cx="${x + 5}" cy="${y - 26}" r="4" fill="${C.brick}" ${ink(1)}/>`,
          `<ellipse cx="${x}" cy="${y - 28}" rx="10" ry="7" fill="none" stroke="${C.green}" stroke-width="3"/>`,
          `<path d="M${x - 8} ${y - 16} q-6 -18 8 -26 q14 8 8 26 Z" fill="${C.orange}" ${ink(1.2)}/>`,
        ][i];
        return vis + cup(x, y, 0.8);
      })
      .join('') +
    person({ x: 150, y: 470, h: 230, back: true, robe: C.ink, hair: HAIR[3], left: [104, 330], right: [196, 330] }),
  // Eight: walking away into the mountains under the moon, eight cups left behind.
  () =>
    sky(C.night, 300) + sun(150, 70, 28, false, 16) + `<circle cx="150" cy="70" r="28" fill="${C.bluePale}" ${ink()}/>` + crescent(150, 70, 22, C.yellow) +
    mountains(300, C.stone, 33, 3, 140, false) + water(300, C.blue) +
    person({ x: 196, y: 286, h: 150, back: true, robe: C.brick, mantle: C.brick, hair: HAIR[0], right: [220, 236] }) + `<path d="M222 236 L230 300" ${ink(4)}/>` +
    [70, 108, 146, 184, 222].map((x) => cup(x, 396, 0.85)).join('') + [89, 127, 165].map((x) => cup(x, 350, 0.85)).join(''),
  // Nine: content and well fed, nine cups on the shelf behind.
  () =>
    sky(C.yellow, 330) + `<path d="M24 230 Q150 180 276 230 V270 Q150 222 24 270 Z" fill="${C.blue}" ${ink()}/>` +
    [40, 72, 104, 136, 164, 196, 228, 260, 150].map((x, i) => (i === 8 ? '' : cup(x + 2, 214 - Math.sin(((x - 24) / 252) * Math.PI) * 44 + 12, 0.62))).join('') + cup(150, 160, 0.62) +
    ground(330, C.sage, false) + `<rect x="80" y="330" width="140" height="18" fill="${C.brown}" ${ink(1.8)}/>` +
    person({ x: 150, y: 404, h: 260, pose: 'sit', robe: C.white, mantle: C.brick, legs: C.brick, tunic: true, skin: SKIN[1], hair: HAIR[0], head: 'hat', headColor: C.brick, left: [170, 270], right: [130, 272] }),
  // Ten: a family beneath a rainbow of ten cups, home on the hill.
  () =>
    land(C.bluePale, 310, C.sage, 6) + `<rect x="210" y="268" width="36" height="30" fill="${C.cream}" ${ink(1.6)}/><path d="M204 268 L228 248 L252 268 Z" fill="${C.brick}" ${ink(1.6)}/>` + tree(260, 300, 70, C.green) +
    rainbow(150, 210, 120) + Array.from({ length: 10 }, (_, i) => cup(150 + Math.cos(Math.PI + (i / 9) * Math.PI) * 120, 210 + Math.sin(Math.PI + (i / 9) * Math.PI) * 120 + 4, 0.55)).join('') +
    `<path d="M18 340 Q120 330 180 350 Q240 370 282 360 V372 Q220 380 160 366 Q100 348 18 356 Z" fill="${C.blue}" ${ink(1.4)}/>` +
    person({ x: 76, y: 404, h: 220, tunic: true, robe: C.brick, legs: C.blue, skin: SKIN[1], hair: HAIR[1], left: [50, 230], right: [96, 300] }) +
    person({ x: 116, y: 404, h: 214, robe: C.blue, skin: SKIN[0], hair: HAIR[2], long: true, left: [100, 300], right: [142, 224] }) +
    person({ x: 196, y: 404, h: 120, tunic: true, robe: C.mustard, legs: C.white, skin: SKIN[0], hair: HAIR[2], left: [174, 324], right: [218, 300] }) +
    person({ x: 244, y: 404, h: 116, robe: C.rose, skin: SKIN[2], hair: HAIR[0], long: true, left: [222, 300], right: [266, 326] }),
  // Page.
  () => courtFigure('cups', 10, { scene: sky(C.bluePale, 320) + water(320, C.blue), figure: { tunic: true, robe: C.blue, mantle: C.rose, legs: C.rose, shoes: C.mustard, head: 'cap', headColor: C.blue, skin: SKIN[0], hair: HAIR[2], left: [128, 300], right: [184, 230] }, extra: cup(188, 216, 0.85) + `<path d="M180 196 q8 -14 16 -2 l6 -6 v12 l-6 -4 q-8 10 -16 0 Z" fill="${C.orange}" ${ink(1.2)}/>` }),
  // Knight.
  () => courtFigure('cups', 11, { scene: land(C.bluePale, 300, C.sage, 44) + `<path d="M18 360 Q150 330 282 370 V390 Q150 352 18 378 Z" fill="${C.blue}" ${ink(1.4)}/>`, figure: { robe: C.blue, armour: true, mantle: C.rose, legs: C.greyPale, head: 'helmet', headColor: C.greyPale, skin: SKIN[0], hair: HAIR[1], right: [196, 230], left: [120, 270] }, extra: cup(198, 220, 0.75) }),
  // Queen.
  () => courtFigure('cups', 12, { scene: sky(C.bluePale, 330) + water(330, C.blue), figure: { robe: C.white, mantle: C.blue, head: 'crown', skin: SKIN[0], hair: HAIR[2], long: true, left: [124, 284], right: [176, 284] }, extra: `<path d="M136 290 L136 250 Q150 230 164 250 L164 290 Z" fill="${C.mustard}" ${ink(1.8)}/><path d="M140 250 q10 -14 20 0" fill="none" ${ink(1.2)}/><circle cx="150" cy="234" r="5" fill="${C.mustard}" ${ink(1.2)}/>${cup(150, 300, 0.5)}` }),
  // King.
  () => courtFigure('cups', 13, { scene: sky(C.bluePale, 340) + water(320, C.blue) + ship(250, 300, 0.9) + `<path d="M40 330 q10 -14 20 0 l6 -6 v12 l-6 -4 q-10 12 -20 -2 Z" fill="${C.orange}" ${ink(1.2)}/>`, throne: C.stone, figure: { robe: C.blue, mantle: C.green, trim: C.mustard, head: 'crown', skin: SKIN[1], hair: HAIR[4], beard: HAIR[4], left: [104, 260], right: [196, 296] }, extra: cup(104, 250, 0.8) + `<path d="M196 300 V210" ${ink(5)}/><path d="M196 300 V210" stroke="${C.mustard}" stroke-width="3"/><circle cx="196" cy="206" r="6" fill="${C.mustard}" ${ink(1.4)}/>` } as CourtArt),
];

const SWORDS: Draw[] = [
  // Ace: a sword held from a cloud, crowned and hung with laurel and palm.
  () =>
    sky(C.greyPale, 330) + mountains(360, C.stone, 3, 4, 110) + ground(360, C.sage, false) +
    sword(150, 300, 250, 0, 1.4) + cloudHand(150, 300, 1, false) +
    `<path d="${poly([[124, 98], [120, 70], [134, 82], [150, 62], [166, 82], [180, 70], [176, 98]], true)}" fill="${C.mustard}" ${ink(2)}/>` +
    `<path d="M124 96 q-20 30 -10 60 M176 96 q20 30 10 60" fill="none" stroke="${C.green}" stroke-width="4"/>` +
    [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${n(76 + (i % 3) * 70)} ${n(140 + Math.floor(i / 3) * 40)} l-4 8 h8 Z" fill="${C.yellow}" ${ink(1)}/>`).join(''),
  // Two: blindfolded, two swords crossed over her heart, the moon above the sea.
  () =>
    sky(C.night, 300) + crescent(232, 70, 16, C.yellow) + water(270, C.bluePale, 340) + `<path d="M210 300 q10 -14 22 0 Z M60 310 q12 -10 24 0 Z" fill="${C.stone}" ${ink(1.4)}/>` + ground(340, C.stone, false) +
    `<rect x="110" y="340" width="80" height="50" fill="${C.greyPale}" ${ink(2)}/>` +
    person({ x: 150, y: 396, h: 280, pose: 'sit', robe: C.white, mantle: C.greyPale, skin: SKIN[0], hair: HAIR[0], blindfold: true, left: [168, 236], right: [132, 236] }) +
    sword(166, 238, 150, -48, 1) + sword(134, 238, 150, 48, 1),
  // Three: a heart pierced by three swords in the rain.
  () =>
    sky(C.grey) + cloud(70, 80, 1.3, C.greyPale) + cloud(230, 70, 1.4, C.greyPale) + cloud(150, 50, 1.2, C.greyPale) + rain(33, 80) +
    heart(150, 240, 70) + sword(150, 340, 220, 0, 1.1) + sword(96, 330, 200, 32, 1.1) + sword(204, 330, 200, -32, 1.1),
  // Four: resting at full length on a tomb, three swords on the wall above.
  () =>
    wall(18, 414, C.stone) +
    `<rect x="190" y="40" width="70" height="100" rx="34" fill="${C.blue}" ${ink(2)}/><path d="M225 40 V140 M190 90 H260" ${ink(2)}/><rect x="190" y="40" width="35" height="50" rx="0" fill="${C.mustard}" opacity="0.8"/><rect x="225" y="90" width="35" height="50" fill="${C.brick}" opacity="0.8"/><rect x="190" y="40" width="70" height="100" rx="34" fill="none" ${ink(2.4)}/>` +
    sword(60, 140, 110, 180, 0.9) + sword(90, 140, 110, 180, 0.9) + sword(120, 140, 110, 180, 0.9) +
    `<rect x="30" y="300" width="240" height="90" fill="${C.greyPale}" ${ink()}/>${shade('M200 300 H270 V390 H200 Z', 0.35)}` +
    `<path d="M50 300 Q60 270 80 270 H226 Q246 272 252 300 Z" fill="${C.mustard}" ${ink(2)}/><circle cx="62" cy="270" r="14" fill="${C.mustard}" ${ink(2)}/><path d="M140 262 l6 -16 l6 16" fill="${C.mustard}" ${ink(1.6)}/>` +
    sword(270, 330, 220, -90, 0.8),
  // Five: one gathers the swords as two others walk away.
  () =>
    sky(C.bluePale, 320) + `<path d="${poly([[18, 40], [80, 80], [120, 50], [180, 96], [240, 60], [282, 90], [282, 18], [18, 18]], true)}" fill="${C.grey}" ${ink(1.6)}/>` + water(300, C.blue, 330) + ground(330, C.sage) +
    person({ x: 220, y: 330, h: 140, back: true, robe: C.green, hair: HAIR[1], grief: true }) + person({ x: 252, y: 330, h: 120, back: true, robe: C.brick, hair: HAIR[0] }) +
    sword(60, 404, 120, -100, 0.8) + sword(96, 410, 120, -80, 0.8) +
    person({ x: 140, y: 404, h: 270, tunic: true, robe: C.brick, mantle: C.green, legs: C.mustard, skin: SKIN[0], hair: HAIR[5], left: [104, 262], right: [176, 270] }) +
    sword(104, 262, 110, -20, 0.9) + sword(110, 266, 110, -36, 0.9) + sword(176, 280, 100, 170, 0.9),
  // Six: a ferryman poles a boat to calmer water, six swords upright in the bow.
  () =>
    sky(C.greyPale, 280) + hills(280, C.green, 61, 16) + `<path d="M18 300 H150 V414 H18 Z" fill="${C.blue}"/><path d="M150 300 H282 V414 H150 Z" fill="${C.bluePale}"/><path d="M18 300 H282 V414 H18 Z" fill="none" ${ink(2)}/>` +
    `<path d="M30 330 q10 -6 20 0 q10 6 20 0 M40 370 q10 -6 20 0 q10 6 20 0 M90 350 q10 -6 20 0 q10 6 20 0" fill="none" stroke="${C.white}" stroke-width="1.6"/>` +
    [110, 126, 142, 158, 174, 190].map((x) => sword(x, 360, 120, 0, 0.7)).join('') +
    person({ x: 128, y: 360, h: 120, pose: 'sit', robe: C.brick, mantle: C.brick, head: 'hood', headColor: C.brick, back: true, hair: C.brick }) +
    person({ x: 160, y: 360, h: 80, pose: 'sit', robe: C.blue, back: true, hair: HAIR[2] }) +
    boat(150, 356, 100) +
    person({ x: 232, y: 366, h: 210, tunic: true, robe: C.brown, legs: C.blue, skin: SKIN[2], hair: HAIR[0], back: true, left: [254, 230], right: [262, 270] }) + `<path d="M248 180 L270 400" ${ink(5)}/><path d="M248 180 L270 400" stroke="${C.brownPale}" stroke-width="3"/>`,
  // Seven: slipping away from the camp with five swords, two left behind.
  () =>
    sky(C.yellow, 300) + tent(60, 300, 1.4, C.mustard) + tent(110, 296, 1, C.brick) + tent(250, 300, 1.2, C.white) + ground(300, C.sage) +
    sword(222, 410, 110, 0, 0.8) + sword(246, 410, 110, 0, 0.8) +
    person({ x: 140, y: 404, h: 270, tunic: true, robe: C.brick, mantle: C.mustard, legs: C.brick, shoes: C.brick, head: 'hat', headColor: C.brick, skin: SKIN[1], hair: HAIR[0], stride: 14, left: [100, 286], right: [178, 254] }) +
    [-64, -56, -48].map((d) => sword(100, 286, 100, d, 0.75)).join('') + [62, 70].map((d) => sword(178, 254, 100, d, 0.75)).join(''),
  // Eight: bound and blindfolded among eight swords, the castle on the cliff.
  () =>
    sky(C.greyPale, 280) + `<path d="M190 280 V140 H282 V280 Z" fill="${C.stone}" ${ink()}/>` + castle(236, 140, 0.9) + ground(280, C.sage) +
    [[60, 380], [180, 380], [160, 404]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="7" fill="${C.bluePale}" ${ink(1.2)}/>`).join('') +
    [44, 70, 96, 204, 230, 256, 120, 182].map((x, i) => sword(x, 410 - (i % 2) * 8, 170, 0, 0.8)).join('') +
    person({ x: 150, y: 404, h: 270, robe: C.brick, skin: SKIN[0], hair: HAIR[1], long: true, blindfold: true }) +
    `<path d="M118 250 Q150 262 182 250 M120 290 Q150 302 180 290 M124 330 Q150 342 176 330" fill="none" stroke="${C.ink}" stroke-width="6"/><path d="M118 250 Q150 262 182 250 M120 290 Q150 302 180 290 M124 330 Q150 342 176 330" fill="none" stroke="${C.white}" stroke-width="3"/>`,
  // Nine: sitting up at night, head in hands, nine swords on the dark wall.
  () =>
    `<rect x="18" y="18" width="264" height="396" fill="${C.ink}"/>` +
    Array.from({ length: 9 }, (_, i) => sword(40, 44 + i * 20, 220, 90, 0.7)).join('') +
    `<rect x="40" y="320" width="230" height="40" fill="${C.brown}" ${ink(2)}/><rect x="40" y="360" width="230" height="50" fill="${C.brownPale}" ${ink(2)}/>` +
    person({ x: 150, y: 400, h: 220, pose: 'sit', robe: C.white, skin: SKIN[0], hair: HAIR[1], grief: true }) +
    `<path d="M40 326 H270 V376 H40 Z" fill="${C.blue}" ${ink(2)}/>` + Array.from({ length: 10 }, (_, i) => (i % 2 ? rose(56 + i * 22, 340 + (i % 3) * 10, 6, C.red) : `<rect x="${50 + i * 22}" y="${336 + (i % 3) * 10}" width="12" height="12" fill="${C.mustard}" ${ink(1)}/>`)).join(''),
  // Ten: the darkest hour; a figure lies under a red cloak before ten swords, dawn breaking.
  () =>
    `<rect x="18" y="18" width="264" height="300" fill="${C.ink}"/><rect x="18" y="260" width="264" height="60" fill="${C.mustard}"/>` + mountains(320, C.night, 71, 4, 60, false) + water(320, C.navy, 350) + ground(350, C.stone, false) +
    Array.from({ length: 10 }, (_, i) => sword(42 + i * 24, 196, 190, 180, 0.8)).join('') +
    `<path d="M34 386 Q60 360 110 364 H250 Q270 370 268 396 H34 Z" fill="${C.brick}" ${ink(2)}/>${shade('M150 366 H250 Q270 370 268 396 H150 Z', 0.4)}<circle cx="44" cy="384" r="12" fill="${HAIR[1]}" ${ink(1.8)}/>`,
  // Page.
  () => courtFigure('swords', 10, { scene: sky(C.bluePale, 320) + cloud(70, 70, 1) + cloud(230, 100, 1.1) + bird(200, 60, 1.2) + bird(226, 74, 1) + hills(320, C.green, 81, 20) + ground(340, C.sage), figure: { tunic: true, robe: C.purple, legs: C.brick, shoes: C.brick, skin: SKIN[0], hair: HAIR[5], left: [116, 290], right: [190, 160] }, extra: sword(190, 170, 140, 0, 1) }),
  // Knight.
  () => courtFigure('swords', 11, { scene: sky(C.bluePale, 320) + `<path d="${poly([[18, 40], [80, 80], [140, 50], [200, 90], [282, 50], [282, 18], [18, 18]], true)}" fill="${C.greyPale}" ${ink(1.6)}/>` + tree(260, 320, 80, C.green) + bird(80, 100, 1.2) + ground(320, C.sage), figure: { robe: C.greyPale, armour: true, mantle: C.brick, legs: C.greyPale, head: 'helmet', headColor: C.greyPale, skin: SKIN[0], hair: HAIR[1], right: [190, 196], left: [112, 270] }, extra: sword(190, 206, 160, 20, 1) }),
  // Queen.
  () => courtFigure('swords', 12, { scene: sky(C.bluePale, 330) + cloud(60, 290, 1.4) + cloud(240, 300, 1.2) + ground(330, C.sage, false) + bird(70, 80, 1.2), figure: { robe: C.white, mantle: C.bluePale, head: 'crown', skin: SKIN[0], hair: HAIR[4], long: true, left: [96, 210], right: [200, 230] }, extra: sword(200, 240, 170, 0, 1) }),
  // King.
  () => courtFigure('swords', 13, { scene: sky(C.bluePale, 330) + cloud(60, 300, 1.3) + ground(330, C.sage, false), throne: C.greyPale, figure: { robe: C.blue, mantle: C.purple, trim: C.mustard, head: 'crown', skin: SKIN[1], hair: HAIR[0], beard: HAIR[0], left: [106, 300], right: [200, 210] }, extra: sword(200, 220, 170, 0, 1) + [[110, 100], [190, 90]].map(([x, y]) => `<path d="M${x} ${y} q-12 -10 -14 4 q8 6 14 -4 q12 -10 14 4 q-8 6 -14 -4" fill="${C.mustard}" ${ink(1.2)}/>`).join('') } as CourtArt),
];

const PENTACLES: Draw[] = [
  // Ace: a pentacle held from a cloud over a garden gate.
  () =>
    sky(C.greyPale, 300) + mountains(300, C.white, 91, 3, 60) + ground(300, C.sage) +
    `<path d="M150 300 L130 414 H170 Z" fill="${C.cream}" ${ink(1.2)}/>` + arch(150, 330, 70, 120, C.green) + [110, 128, 172, 190, 150].map((x, i) => rose(x, 226 + (i % 2) * 8 - (i === 4 ? 14 : 0), 6)).join('') +
    [50, 80, 220, 250].map((x) => lily(x, 370, 1.2)).join('') +
    pentacle(150, 110, 54) + cloudHand(150, 176, 1, true),
  // Two: juggling two pentacles in an endless loop, ships riding high waves.
  () =>
    sky(C.bluePale, 290) + `<path d="M18 230 Q60 190 100 230 Q140 270 180 210 Q220 170 282 230 V300 H18 Z" fill="${C.blue}" ${ink(2)}/>` + ship(60, 220, 1) + ship(210, 196, 1) + ground(300, C.sage) +
    person({ x: 150, y: 404, h: 270, tunic: true, robe: C.brick, mantle: C.mustard, legs: C.green, shoes: C.brick, head: 'hat', headColor: C.brick, skin: SKIN[1], hair: HAIR[0], stride: 10, left: [100, 292], right: [200, 240] }) +
    lemniscate(150, 268, 2.6) + pentacle(100, 296, 20) + pentacle(200, 240, 20),
  // Three: a mason at work in the arch, consulting with two others.
  () =>
    wall(18, 414, C.stone) + arch(150, 414, 140, 330, C.greyPale) + `<rect x="80" y="84" width="140" height="330" fill="${C.ink}" opacity="0.85"/>` +
    [120, 150, 180].map((x, i) => pentacle(x, i === 1 ? 110 : 132, 14)).join('') +
    `<rect x="120" y="270" width="60" height="16" fill="${C.brown}" ${ink(1.6)}/>` +
    person({ x: 150, y: 270, h: 140, tunic: true, robe: C.purple, legs: C.brick, skin: SKIN[0], hair: HAIR[1], left: [130, 180], right: [168, 172] }) + `<path d="M168 172 l14 -20" ${ink(3)}/>` +
    person({ x: 96, y: 404, h: 230, robe: C.brown, head: 'hood', headColor: C.brown, skin: SKIN[0], hair: HAIR[1], right: [130, 300] }) +
    person({ x: 210, y: 404, h: 220, robe: C.brick, mantle: C.mustard, skin: SKIN[2], hair: HAIR[3], left: [176, 300] }) + `<rect x="128" y="290" width="50" height="34" fill="${C.white}" ${ink(1.6)}/><path d="M136 300 H170 M136 312 H162" ${ink(1)}/>`,
  // Four: holding tight to what he has, one pentacle on his crown, two beneath his feet.
  () =>
    sky(C.greyPale, 300) + town(70, 300, 1.2, 11) + town(230, 300, 1.1, 12) + ground(300, C.stone, false) +
    `<rect x="100" y="330" width="100" height="56" fill="${C.greyPale}" ${ink(2)}/>` +
    person({ x: 150, y: 380, h: 270, pose: 'sit', robe: C.brick, mantle: C.ink, head: 'crown', skin: SKIN[0], hair: HAIR[1], left: [136, 236], right: [164, 236] }) +
    pentacle(150, 242, 26) + pentacle(150, 146, 15) + pentacle(116, 392, 16) + pentacle(184, 392, 16),
  // Five: two travellers in the snow pass a lit window.
  () =>
    `<rect x="18" y="18" width="264" height="396" fill="${C.ink}"/>` + `<rect x="40" y="40" width="110" height="170" fill="${C.mustard}" ${ink()}/>` + [[66, 70], [124, 70], [95, 112], [66, 156], [124, 156]].map(([x, y]) => pentacle(x, y, 16)).join('') + `<path d="M40 210 H150 M95 40 V210" ${ink(2)}/>` +
    `<path d="M18 340 Q150 320 282 344 V414 H18 Z" fill="${C.white}" ${ink(2)}/>` + Array.from({ length: 24 }, (_, i) => `<circle cx="${30 + ((i * 47) % 250)}" cy="${30 + ((i * 83) % 300)}" r="2" fill="${C.white}"/>`).join('') +
    person({ x: 110, y: 404, h: 220, robe: C.greyPale, mantle: C.grey, head: 'hood', headColor: C.grey, skin: SKIN[0], hair: HAIR[1], grief: true }) +
    person({ x: 200, y: 404, h: 230, tunic: true, robe: C.stone, legs: C.white, skin: SKIN[1], hair: HAIR[0], head: 'band', headColor: C.white, left: [178, 300], right: [222, 300] }) + `<path d="M178 300 L170 404 M222 300 L230 404" ${ink(4)}/><path d="M170 300 H186 M214 300 H230" ${ink(3)}/>`,
  // Six: a merchant weighs out coins to two kneeling at his feet.
  () =>
    land(C.bluePale, 300, C.sage, 66) + castle(230, 300, 0.7) +
    person({ x: 150, y: 404, h: 290, robe: C.brick, mantle: C.blue, head: 'hat', headColor: C.brick, skin: SKIN[1], hair: HAIR[0], left: [96, 198], right: [196, 280] }) +
    scales(96, 186, 0.9) + `<circle cx="210" cy="300" r="5" fill="${C.mustard}" ${ink(1)}/><circle cx="216" cy="316" r="5" fill="${C.mustard}" ${ink(1)}/>` +
    person({ x: 64, y: 410, h: 150, pose: 'kneel', robe: C.greyPale, skin: SKIN[2], hair: HAIR[0], right: [96, 330] }) +
    person({ x: 236, y: 410, h: 150, pose: 'kneel', robe: C.stone, skin: SKIN[0], hair: HAIR[1], left: [210, 320] }) +
    [[70, 60], [150, 40], [230, 60], [100, 110], [200, 110], [150, 96]].map(([x, y]) => pentacle(x, y, 14)).join(''),
  // Seven: leaning on his hoe, watching the crop of pentacles grow.
  () =>
    land(C.bluePale, 300, C.sage, 76) +
    bush(196, 404, 3.2, C.green) + [[170, 300], [206, 290], [240, 310], [180, 340], [216, 334], [250, 350], [196, 376]].map(([x, y]) => pentacle(x, y, 15)).join('') +
    person({ x: 90, y: 404, h: 270, tunic: true, robe: C.brick, mantle: C.blue, legs: C.mustard, skin: SKIN[2], hair: HAIR[0], left: [110, 240], right: [118, 250] }) +
    `<path d="M120 220 L124 404" ${ink(5)}/><path d="M120 220 L124 404" stroke="${C.brownPale}" stroke-width="3"/><path d="M116 396 h20 v10 h-20 Z" fill="${C.grey}" ${ink(1.4)}/>` + pentacle(116, 396, 12),
  // Eight: the craftsman at his bench, carving pentacle after pentacle.
  () =>
    land(C.bluePale, 300, C.sage, 86) + town(240, 300, 0.7) +
    `<path d="M48 404 V96" ${ink(6)}/><path d="M48 404 V96" stroke="${C.brown}" stroke-width="3"/>` + [116, 160, 204, 248, 292].map((y) => pentacle(48, y, 18)).join('') + pentacle(84, 396, 16) +
    `<rect x="160" y="320" width="100" height="14" fill="${C.brown}" ${ink(1.8)}/><path d="M170 334 V404 M250 334 V404" ${ink(4)}/>` +
    person({ x: 150, y: 404, h: 240, pose: 'sit', tunic: true, robe: C.blue, mantle: C.brick, legs: C.brick, skin: SKIN[0], hair: HAIR[1], left: [196, 304], right: [216, 290] }) + pentacle(210, 310, 18) + `<path d="M216 290 l10 -20" ${ink(3)}/>`,
  // Nine: at ease in her vineyard, a falcon on her glove.
  () =>
    sky(C.yellow, 300) + castle(240, 296, 0.7) + ground(300, C.sage) +
    [40, 70, 230, 260].map((x, i) => `<path d="M${x} 404 V170" ${ink(3)}/>` + grapes(x, 190 + (i % 2) * 40, 1.2) + grapes(x, 270 + (i % 2) * 30, 1.2)).join('') +
    person({ x: 150, y: 404, h: 290, robe: C.mustard, mantle: C.brick, skin: SKIN[0], hair: HAIR[5], long: true, head: 'hat', headColor: C.brick, left: [104, 210], right: [190, 300] }) + dots(124, 250, 56, 130) +
    `<path d="M94 210 q-6 -20 10 -26 q12 6 10 24 Z" fill="${C.brown}" ${ink(1.4)}/><path d="M112 192 l6 2 l-6 2" fill="${C.mustard}" ${ink(1)}/>` +
    [[56, 120], [244, 120], [56, 330], [244, 330], [100, 380], [200, 380], [56, 225], [244, 225], [190, 310]].map(([x, y]) => pentacle(x, y, 13)).join(''),
  // Ten: three generations and their dogs under the family arch, ten pentacles about them.
  () =>
    sky(C.bluePale, 260) + castle(150, 252, 0.8) + ground(260, C.sage) + arch(150, 414, 150, 280, C.stone) +
    person({ x: 60, y: 404, h: 240, pose: 'sit', robe: C.brick, mantle: C.mustard, skin: SKIN[0], hair: HAIR[4], beard: HAIR[4], left: [90, 320] }) + dots(42, 260, 36, 120, C.green) +
    dog(100, 404, 0.8, C.white, -1) + dog(84, 412, 0.7, C.grey, -1) +
    person({ x: 160, y: 380, h: 170, robe: C.purple, skin: SKIN[1], hair: HAIR[0], right: [190, 290] }) +
    person({ x: 214, y: 380, h: 160, robe: C.rose, skin: SKIN[0], hair: HAIR[2], long: true, left: [192, 294] }) +
    person({ x: 186, y: 410, h: 90, tunic: true, robe: C.blue, legs: C.white, skin: SKIN[0], hair: HAIR[2] }) +
    [[64, 56], [116, 72], [184, 72], [236, 56], [64, 130], [236, 130], [150, 118], [116, 170], [184, 170], [150, 216]].map(([x, y]) => pentacle(x, y, 15)).join(''),
  // Page.
  () => courtFigure('pentacles', 10, { scene: land(C.bluePale, 320, C.sage, 101) + tree(60, 330, 110, C.green) + `<path d="M180 340 h100 M190 352 h92 M200 364 h82" stroke="${C.brown}" stroke-width="2"/>`, figure: { tunic: true, robe: C.green, mantle: C.brown, legs: C.brown, shoes: C.brown, head: 'hat', headColor: C.brick, skin: SKIN[0], hair: HAIR[1], left: [118, 270], right: [196, 172] }, extra: pentacle(204, 148, 22) }),
  // Knight.
  () => courtFigure('pentacles', 11, { scene: sky(C.yellow, 300) + `<path d="M18 300 H282 V414 H18 Z" fill="${C.brownPale}" ${ink(2)}/>` + Array.from({ length: 6 }, (_, i) => `<path d="M18 ${316 + i * 16} H282" stroke="${C.brown}" stroke-width="2"/>`).join(''), figure: { robe: C.greyPale, armour: true, mantle: C.brick, legs: C.greyPale, head: 'helmet', headColor: C.greyPale, skin: SKIN[2], hair: HAIR[0], right: [190, 236], left: [120, 270], coat: C.ink } as Partial<Person>, extra: pentacle(194, 226, 18) }),
  // Queen.
  () => courtFigure('pentacles', 12, { scene: sky(C.yellow, 330) + mountains(330, C.bluePale, 111, 3, 70) + ground(330, C.sage, false) + `<path d="M24 18 Q60 120 30 200 M276 18 Q240 120 270 200" fill="none" stroke="${C.green}" stroke-width="4"/>` + [[40, 60], [60, 110], [36, 160], [260, 60], [240, 110], [264, 160]].map(([x, y]) => rose(x, y, 8)).join(''), figure: { robe: C.brick, mantle: C.green, head: 'crown', skin: SKIN[2], hair: HAIR[0], long: true, left: [130, 290], right: [170, 290] }, extra: pentacle(150, 290, 26) + rabbit(238, 410, 1.2) }),
  // King.
  () => courtFigure('pentacles', 13, { scene: sky(C.yellow, 330) + castle(240, 330, 0.9) + ground(330, C.sage, false), throne: C.ink, figure: { robe: C.ink, mantle: C.green, trim: C.mustard, head: 'crown', skin: SKIN[1], hair: HAIR[0], beard: HAIR[0], left: [110, 300], right: [196, 230] }, extra: dots(110, 260, 80, 130, C.purple) + pentacle(110, 296, 22) + `<path d="M196 240 V170" ${ink(5)}/><path d="M196 240 V170" stroke="${C.mustard}" stroke-width="3"/><circle cx="196" cy="164" r="8" fill="${C.mustard}" ${ink(1.4)}/>` + [[96, 100], [204, 100]].map(([x, y]) => `<path d="M${x - 14} ${y - 10} q-8 -8 -4 -16 q4 10 10 10 Z M${x + 14} ${y - 10} q8 -8 4 -16 q-4 10 -10 10 Z" fill="${C.white}" ${ink(1.1)}/><ellipse cx="${x}" cy="${y}" rx="12" ry="14" fill="${C.brownPale}" ${ink(1.4)}/>`).join('') + grapes(70, 380, 1.4) + grapes(230, 380, 1.4) } as CourtArt),
];

/** Robe pattern dots, laid over a robe already drawn. */
function dots(x: number, y: number, w: number, h: number, fill: string = C.brick): string {
  let out = '';
  for (let yy = y; yy < y + h; yy += 16) for (let xx = x + (((yy - y) / 16) % 2) * 8; xx < x + w; xx += 16) out += `<circle cx="${n(xx)}" cy="${n(yy)}" r="2.6" fill="${fill}" ${ink(0.8)}/>`;
  return out;
}

const SUITS: Record<Suit, Draw[]> = { wands: WANDS, cups: CUPS, swords: SWORDS, pentacles: PENTACLES };

export function minors(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const suit of ['wands', 'cups', 'swords', 'pentacles'] as Suit[]) {
    SUITS[suit].forEach((draw, rank) => {
      out[`${suit}-${rank}`] = card({ label: rank >= 1 && rank <= 9 ? ROMAN[rank + 1] : '', title: `${RANKS[rank]} of ${SUIT_NAME[suit]}`, body: draw() });
    });
  }
  return out;
}

