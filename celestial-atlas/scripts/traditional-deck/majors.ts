// The 22 Major Arcana of the Traditional deck, each with its customary
// symbolism drawn in-house in a woodcut style.
import { crayfish, dog, horse, lion, saddle, sphinx } from '../comic-deck/lib.ts';
import { cup, pentacle, sword, wand } from './emblems.ts';
import {
  C,
  card,
  castle,
  cloud,
  crescent,
  ground,
  HAIR,
  hatch,
  hills,
  ink,
  lily,

  mountains,
  n,
  person,
  pillar,
  poly,
  rose,
  shade,
  SKIN,
  sky,
  starShape,
  stars,
  sun,
  sunflower,
  throne,
  tree,
  wall,
  water,
  wreath,
} from './lib.ts';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const TITLES = [
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor', 'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit', 'Wheel of Fortune',
  'Justice', 'The Hanged Man', 'Death', 'Temperance', 'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World',
];

/** A figure-of-eight sign of infinity. */
export function lemniscate(x: number, y: number, s: number): string {
  return `<path d="M${n(x)} ${n(y)} C${n(x - 8 * s)} ${n(y - 9 * s)} ${n(x - 20 * s)} ${n(y - 9 * s)} ${n(x - 20 * s)} ${n(y)} C${n(x - 20 * s)} ${n(y + 9 * s)} ${n(x - 8 * s)} ${n(y + 9 * s)} ${n(x)} ${n(y)} C${n(x + 8 * s)} ${n(y - 9 * s)} ${n(x + 20 * s)} ${n(y - 9 * s)} ${n(x + 20 * s)} ${n(y)} C${n(x + 20 * s)} ${n(y + 9 * s)} ${n(x + 8 * s)} ${n(y + 9 * s)} ${n(x)} ${n(y)} Z" fill="none" stroke="${C.ink}" stroke-width="${n(3.2 * s)}"/>`;
}

export function scales(x: number, y: number, s: number): string {
  const pan = (px: number) => `<path d="M${n(px)} ${n(y)} L${n(px - 12 * s)} ${n(y + 24 * s)} M${n(px)} ${n(y)} L${n(px + 12 * s)} ${n(y + 24 * s)}" ${ink(1)}/><path d="M${n(px - 14 * s)} ${n(y + 24 * s)} Q${n(px)} ${n(y + 34 * s)} ${n(px + 14 * s)} ${n(y + 24 * s)} Z" fill="${C.mustard}" ${ink(1.4)}/>`;
  return `<path d="M${n(x)} ${n(y + 10 * s)} V${n(y - 8 * s)} M${n(x - 26 * s)} ${n(y)} H${n(x + 26 * s)}" ${ink(2.4)}/>${pan(x - 26 * s)}${pan(x + 26 * s)}`;
}

/** Four beings in clouds at the corners: angel, eagle, bull and lion. */
function fourBeings(): string {
  const angel = (x: number, y: number) => `${cloud(x, y + 14, 0.7)}<circle cx="${n(x)}" cy="${n(y - 2)}" r="11" fill="${SKIN[0]}" ${ink(1.6)}/><path d="M${n(x - 11)} ${n(y - 4)} Q${n(x)} ${n(y - 20)} ${n(x + 11)} ${n(y - 4)} Q${n(x)} ${n(y - 10)} ${n(x - 11)} ${n(y - 4)} Z" fill="${HAIR[2]}" ${ink(1.2)}/><circle cx="${n(x - 4)}" cy="${n(y - 2)}" r="1.3" fill="${C.ink}"/><circle cx="${n(x + 4)}" cy="${n(y - 2)}" r="1.3" fill="${C.ink}"/>`;
  const eagle = (x: number, y: number) => `${cloud(x, y + 14, 0.7)}<path d="M${n(x - 10)} ${n(y + 8)} Q${n(x - 12)} ${n(y - 12)} ${n(x + 2)} ${n(y - 12)} Q${n(x + 12)} ${n(y - 10)} ${n(x + 10)} ${n(y)} L${n(x + 18)} ${n(y + 4)} L${n(x + 8)} ${n(y + 6)} Q${n(x + 4)} ${n(y + 10)} ${n(x - 10)} ${n(y + 8)} Z" fill="${C.brown}" ${ink(1.6)}/><path d="M${n(x + 10)} ${n(y)} L${n(x + 18)} ${n(y + 4)} L${n(x + 8)} ${n(y + 6)} Z" fill="${C.mustard}" ${ink(1.2)}/><circle cx="${n(x + 4)}" cy="${n(y - 4)}" r="1.6" fill="${C.ink}"/>`;
  const bull = (x: number, y: number) => `${cloud(x, y + 12, 0.7)}<path d="M${n(x - 9)} ${n(y - 10)} q-10 -2 -12 -12 q8 4 14 4 Z M${n(x + 9)} ${n(y - 10)} q10 -2 12 -12 q-8 4 -14 4 Z" fill="${C.white}" ${ink(1.2)}/><path d="M${n(x - 11)} ${n(y - 10)} Q${n(x)} ${n(y - 16)} ${n(x + 11)} ${n(y - 10)} L${n(x + 8)} ${n(y + 8)} Q${n(x)} ${n(y + 13)} ${n(x - 8)} ${n(y + 8)} Z" fill="${C.brownPale}" ${ink(1.6)}/><circle cx="${n(x - 4)}" cy="${n(y - 4)}" r="1.4" fill="${C.ink}"/><circle cx="${n(x + 4)}" cy="${n(y - 4)}" r="1.4" fill="${C.ink}"/><ellipse cx="${n(x)}" cy="${n(y + 6)}" rx="5" ry="3" fill="${C.rose}" ${ink(1)}/>`;
  const lionHead = (x: number, y: number) => `${cloud(x, y + 12, 0.7)}${starShape(x, y - 2, 17, 11, 12, C.orange, 1.4)}<circle cx="${n(x)}" cy="${n(y - 2)}" r="10" fill="${C.mustard}" ${ink(1.6)}/><circle cx="${n(x - 4)}" cy="${n(y - 4)}" r="1.4" fill="${C.ink}"/><circle cx="${n(x + 4)}" cy="${n(y - 4)}" r="1.4" fill="${C.ink}"/><path d="M${n(x - 3)} ${n(y + 2)} l3 3 l3 -3" fill="none" ${ink(1.1)}/>`;
  return angel(52, 62) + eagle(248, 62) + bull(52, 376) + lionHead(248, 376);
}

/** Robe patterned with small dots, as an overlay on a robe already drawn. */
const dots = (x: number, y: number, w: number, h: number, fill: string, seed = 1) => {
  let out = '';
  let i = seed;
  for (let yy = y; yy < y + h; yy += 16) for (let xx = x + ((yy / 16) % 2) * 8; xx < x + w; xx += 16) out += `<circle cx="${n(xx + ((i++ * 7) % 5))}" cy="${n(yy)}" r="2.6" fill="${fill}" ${ink(0.8)}/>`;
  return out;
};

const MAJORS: (() => string)[] = [
  // 0 The Fool: at the cliff edge with a white rose, a bundle and a little dog.
  () =>
    sky(C.yellow, 300) +
    sun(236, 74, 26) +
    mountains(300, C.white, 2, 4, 110) +
    `<path d="M18 330 Q90 300 170 322 Q210 330 236 316 L250 414 H18 Z" fill="${C.sage}" ${ink()}/><path d="M236 316 L252 330 L246 360 L262 414 H250 Z" fill="${C.stone}" ${ink(2)}/>${shade('M236 316 L252 330 L246 360 L262 414 H250 Z', 0.5)}` +
    `<path d="M252 330 L282 334 V414 H262 L246 360 Z" fill="${C.bluePale}" ${ink(1.6)}/>` +
    person({ x: 160, y: 340, h: 250, tunic: true, robe: C.navy, trim: C.mustard, belt: C.mustard, legs: C.white, shoes: C.mustard, mantle: C.red, sleeves: C.white, skin: SKIN[0], hair: HAIR[2], head: 'feather', left: [110, 222], right: [200, 172], stride: 10 }) +
    dots(130, 196, 60, 50, C.mustard, 3) +
    rose(108, 214, 7, C.white) +
    `<path d="M200 172 L236 112" ${ink(4)}/><path d="M200 172 L236 112" stroke="${C.brownPale}" stroke-width="2.2"/><path d="M226 106 q10 -18 26 -6 q6 16 -10 20 q-12 2 -16 -14 Z" fill="${C.brick}" ${ink(1.8)}/>` +
    dog(76, 344, 0.95, C.white, 1),

  // I The Magician: the four suit tools on his table, wand raised, infinity above.
  () =>
    sky(C.yellow) +
    lemniscate(150, 52, 1) +
    [42, 76, 224, 258].map((x, i) => rose(x, 34 + (i % 2) * 12, 9)).join('') +
    `<path d="M24 26 Q60 70 32 110 M276 26 Q240 70 268 110" fill="none" stroke="${C.green}" stroke-width="3"/>` +
    person({ x: 150, y: 400, h: 300, robe: C.white, mantle: C.brick, belt: C.blue, skin: SKIN[1], hair: HAIR[3], head: 'band', headColor: C.white, right: [204, 118], left: [96, 300] }) +
    wand(204, 142, 204, 84, 6, 0) +
    `<circle cx="204" cy="84" r="4" fill="${C.white}" ${ink(1.2)}/>` +
    `<rect x="30" y="300" width="240" height="22" fill="${C.brown}" ${ink()}/><rect x="40" y="322" width="220" height="92" fill="${C.brownPale}" ${ink()}/>${shade('M180 322 H260 V414 H180 Z', 0.35)}` +
    cup(70, 282, 0.8) +
    pentacle(120, 290, 11) +
    sword(178, 294, 64, 80, 0.7) +
    wand(218, 296, 262, 288, 5, 0) +
    [60, 110, 190, 240].map((x) => lily(x, 384, 1.1)).join(''),

  // II The High Priestess: between the dark and light pillars, a scroll and the crescent.
  () =>
    sky(C.navy) +
    stars(22, 10, 30, 140, C.white) +
    `<rect x="72" y="40" width="156" height="374" fill="${C.blue}" ${ink(2)}/>` +
    Array.from({ length: 14 }, (_, i) => `<circle cx="${n(88 + (i % 4) * 42)}" cy="${n(60 + Math.floor(i / 4) * 50)}" r="9" fill="${C.brick}" ${ink(1.3)}/><path d="M${n(84 + (i % 4) * 42)} ${n(52 + Math.floor(i / 4) * 50)} l4 -4 l4 4" fill="none" ${ink(1.1)}/>`).join('') +
    pillar(48, 414, 330, 42, C.ink, 'B', C.white) +
    pillar(252, 414, 330, 42, C.white, 'J', C.ink) +
    person({ x: 150, y: 412, h: 310, pose: 'sit', robe: C.bluePale, mantle: C.blue, skin: SKIN[0], hair: HAIR[3], head: 'veil', headColor: C.white, left: [130, 300], right: [172, 298] }) +
    `<circle cx="150" cy="164" r="11" fill="${C.white}" ${ink(1.8)}/>${crescent(130, 164, 12, C.white)}${crescent(170, 164, 12, C.white, 180)}` +
    `<rect x="126" y="286" width="48" height="26" rx="4" fill="${C.white}" ${ink(1.8)}/><path d="M132 294 H168 M132 300 H162" ${ink(1)}/><circle cx="126" cy="299" r="5" fill="${C.cream}" ${ink(1.4)}/>` +
    crescent(150, 396, 20, C.yellow, 90),

  // III The Empress: crowned with stars, sceptre in hand, among ripe wheat.
  () =>
    sky(C.yellow, 260) +
    tree(40, 270, 150, C.greenDeep) +
    tree(90, 260, 130, C.green) +
    tree(250, 262, 150, C.greenDeep) +
    `<path d="M200 120 V262" stroke="${C.bluePale}" stroke-width="14"/><path d="M193 120 V262 M207 120 V262" ${ink(1.4)}/>` +
    ground(258, C.sage) +
    `<rect x="94" y="180" width="112" height="200" rx="16" fill="${C.red}" ${ink()}/>${shade('M160 182 H200 Q206 190 206 200 V378 H160 Z', 0.4)}` +
    person({ x: 150, y: 396, h: 290, pose: 'sit', robe: C.white, mantle: C.brick, skin: SKIN[0], hair: HAIR[2], long: true, head: 'stars', left: [104, 316], right: [196, 214] }) +
    dots(116, 250, 68, 130, C.brick, 2) +
    `<path d="M196 230 V176" ${ink(5)}/><path d="M196 230 V176" stroke="${C.mustard}" stroke-width="3"/><circle cx="196" cy="170" r="8" fill="${C.mustard}" ${ink(1.6)}/>` +
    `<path d="M70 336 Q96 326 98 352 Q96 378 70 394 Q44 378 42 352 Q44 326 70 336 Z" fill="${C.mustard}" ${ink(1.8)}/><circle cx="70" cy="352" r="7" fill="none" ${ink(2.2)}/><path d="M70 359 V374 M63 367 H77" ${ink(2.2)}/>` +
    Array.from({ length: 9 }, (_, i) => {
      const x = 40 + i * 28;
      return `<path d="M${x} 414 V384" ${ink(1.6)}/><ellipse cx="${x}" cy="378" rx="4" ry="10" fill="${C.mustard}" ${ink(1.2)}/>`;
    }).join(''),

  // IV The Emperor: a ram-headed stone throne, orb and sceptre, bare mountains.
  () =>
    sky(C.orange, 300) +
    mountains(300, C.brick, 8, 4, 150, false) +
    `<path d="M18 300 H282 V414 H18 Z" fill="${C.brownPale}" ${ink(2)}/>` +
    throne(150, 404, 300, C.stone, C.mustard) +
    [-1, 1].map((d) => `<circle cx="${150 + d * 76}" cy="118" r="15" fill="${C.white}" ${ink(1.8)}/><path d="M${150 + d * 76} 118 m${-d * 8} -4 a9 9 0 1 0 ${d * 12} 2" fill="none" ${ink(2)}/>`).join('') +
    person({ x: 150, y: 404, h: 300, pose: 'sit', robe: C.brick, mantle: C.redDeep, tunic: true, armour: true, legs: C.greyPale, skin: SKIN[1], hair: HAIR[4], beard: HAIR[4], head: 'crown', left: [96, 290], right: [204, 230] }) +
    `<circle cx="96" cy="280" r="12" fill="${C.mustard}" ${ink(1.8)}/><path d="M96 268 V260 M91 264 H101" ${ink(2)}/>` +
    `<path d="M204 246 V160" ${ink(5)}/><path d="M204 246 V160" stroke="${C.mustard}" stroke-width="3"/><circle cx="204" cy="150" r="10" fill="none" stroke="${C.ink}" stroke-width="6"/><circle cx="204" cy="150" r="10" fill="none" stroke="${C.mustard}" stroke-width="3"/><path d="M194 162 H214" stroke="${C.ink}" stroke-width="6"/><path d="M194 162 H214" stroke="${C.mustard}" stroke-width="3"/>`,

  // V The Hierophant: between grey pillars, blessing two kneeling followers.
  () =>
    sky(C.greyPale) +
    pillar(46, 414, 340, 40, C.stone) +
    pillar(254, 414, 340, 40, C.stone) +
    throne(150, 360, 270, C.grey, C.mustard) +
    person({ x: 150, y: 360, h: 280, pose: 'sit', robe: C.brick, mantle: C.redDeep, trim: C.mustard, skin: SKIN[0], hair: HAIR[4], head: 'triple', headColor: C.mustard, right: [196, 150], left: [104, 250] }) +
    `<path d="M196 150 v-14 M200 152 v-14" ${ink(3)}/>` +
    `<path d="M104 262 V96" ${ink(5)}/><path d="M104 262 V96" stroke="${C.mustard}" stroke-width="3"/>${[100, 112, 124].map((y, i) => `<circle cx="104" cy="${y}" r="${5 - i}" fill="${C.mustard}" ${ink(1.2)}/>`).join('')}` +
    `<g transform="rotate(-30 150 372)"><rect x="118" y="368" width="64" height="7" fill="${C.mustard}" ${ink(1.4)}/><circle cx="118" cy="371" r="7" fill="none" stroke="${C.ink}" stroke-width="4"/></g><g transform="rotate(30 150 372)"><rect x="118" y="368" width="64" height="7" fill="${C.greyPale}" ${ink(1.4)}/><circle cx="118" cy="371" r="7" fill="none" stroke="${C.ink}" stroke-width="4"/></g>` +
    person({ x: 78, y: 414, h: 160, pose: 'kneel', robe: C.brick, back: true, hair: HAIR[1] }) +
    dots(60, 352, 36, 54, C.white, 4) +
    person({ x: 222, y: 414, h: 160, pose: 'kneel', robe: C.white, back: true, hair: HAIR[0] }) +
    `<path d="M206 362 l6 10 l6 -10 M222 380 l6 10 l6 -10" fill="none" stroke="${C.green}" stroke-width="2"/>`,

  // VI The Lovers: an angel above, a man and a woman below, two trees.
  () =>
    sky(C.bluePale, 330) +
    sun(150, 52, 26, false, 20) +
    cloud(150, 196, 1.6) +
    person({ x: 150, y: 210, h: 150, robe: C.purple, wings: C.red, skin: SKIN[0], hair: HAIR[5], long: true, left: [86, 110], right: [214, 110] }) +
    `<path d="M150 330 L180 250 L206 330 Z" fill="${C.stone}" ${ink(2)}/>` +
    ground(330, C.sage) +
    tree(58, 330, 120, C.green, C.brick) +
    `<path d="M70 300 q-10 -14 2 -26 q10 -12 -2 -24" fill="none" stroke="${C.ink}" stroke-width="5"/><path d="M70 300 q-10 -14 2 -26 q10 -12 -2 -24" fill="none" stroke="${C.green}" stroke-width="2.6"/>` +
    `<path d="M240 330 V230" ${ink(4)}/>${[0, 1, 2, 3].map((i) => `<path d="M${226 + (i % 2) * 28} ${246 + i * 20} q-6 -10 2 -16 q6 8 -2 16 Z" fill="${C.orange}" ${ink(1.2)}/>`).join('')}` +
    person({ x: 112, y: 404, h: 190, robe: C.white, mantle: C.bluePale, skin: SKIN[1], hair: HAIR[1], right: [140, 296] }) +
    person({ x: 188, y: 404, h: 182, robe: C.white, mantle: C.rose, skin: SKIN[0], hair: HAIR[2], long: true, left: [160, 296] }),

  // VII The Chariot: a crowned charioteer under a starry canopy, two sphinxes.
  () =>
    sky(C.yellow, 290) +
    castle(54, 290, 0.9) +
    castle(246, 290, 0.8) +
    wall(262, 292) +
    water(292, C.blue, 330) +
    ground(330, C.sage) +
    `<path d="M70 96 H230 L224 116 H76 Z" fill="${C.navy}" ${ink()}/>${stars(70, 6, 100, 112, C.white)}<path d="M80 116 V250 M220 116 V250" ${ink(4)}/>` +
    person({ x: 150, y: 330, h: 230, tunic: true, armour: true, robe: C.greyPale, mantle: C.blue, skin: SKIN[1], hair: HAIR[1], head: 'crown', left: [112, 236], right: [194, 200] }) +
    `<path d="M194 214 V150" ${ink(5)}/><path d="M194 214 V150" stroke="${C.mustard}" stroke-width="3"/><circle cx="194" cy="146" r="6" fill="${C.mustard}" ${ink(1.4)}/>` +
    `<rect x="64" y="250" width="172" height="94" fill="${C.stone}" ${ink()}/>${shade('M180 250 H236 V344 H180 Z', 0.4)}<circle cx="150" cy="282" r="14" fill="${C.brick}" ${ink(1.6)}/><path d="M128 282 q-14 -10 -24 -2 M172 282 q14 -10 24 -2" fill="none" ${ink(2.6)}/>` +
    `<circle cx="74" cy="352" r="16" fill="${C.greyPale}" ${ink()}/><circle cx="226" cy="352" r="16" fill="${C.greyPale}" ${ink()}/>` +
    sphinx(96, 404, 1.15, C.ink, C.grey, 1) +
    sphinx(204, 404, 1.15, C.white, C.stone, -1),

  // VIII Strength: a woman gently closing a lion's jaws, infinity above her head.
  () =>
    sky(C.yellow, 300) +
    mountains(300, C.bluePale, 11, 3, 80) +
    ground(300, C.sage) +
    person({ x: 108, y: 404, h: 290, robe: C.white, belt: C.rose, skin: SKIN[0], hair: HAIR[2], long: true, head: 'wreath', headColor: C.rose, left: [150, 286], right: [176, 316] }) +
    lemniscate(108, 104, 0.9) +
    [92, 104, 116, 128].map((y, i) => rose(i % 2 ? 128 : 88, 160 + y, 5, C.rose)).join('') +
    lion(196, 408, 1.5, -1),

  // IX The Hermit: on a snowy summit, lantern raised, staff in hand.
  () =>
    sky(C.night, 330) +
    stars(91, 8, 30, 200, C.white) +
    mountains(340, C.bluePale, 13, 4, 120) +
    `<path d="M18 360 Q150 320 282 360 V414 H18 Z" fill="${C.white}" ${ink()}/>${shade('M180 344 Q240 350 282 360 V414 H180 Z', 0.3)}` +
    person({ x: 150, y: 392, h: 300, robe: C.grey, mantle: C.greyPale, skin: SKIN[0], hair: HAIR[4], beard: HAIR[4], head: 'hood', headColor: C.grey, right: [204, 158], left: [104, 270] }) +
    `<path d="M104 200 L96 396" ${ink(5)}/><path d="M104 200 L96 396" stroke="${C.brownPale}" stroke-width="3"/>` +
    `<path d="M204 158 V172" ${ink(2)}/><rect x="190" y="172" width="28" height="40" rx="4" fill="${C.yellow}" ${ink(2)}/><path d="M190 182 H218 M190 202 H218" ${ink(1.4)}/>${starShape(204, 192, 9, 4, 6, C.white, 1)}<path d="M186 172 L204 164 L222 172 Z" fill="${C.mustard}" ${ink(1.4)}/>`,

  // X Wheel of Fortune: the turning wheel with a sphinx above, a serpent and a jackal-headed figure.
  () =>
    sky(C.blue) +
    cloud(150, 230, 3, C.bluePale) +
    `<circle cx="150" cy="230" r="100" fill="${C.mustard}" ${ink(2.6)}/><circle cx="150" cy="230" r="82" fill="${C.yellow}" ${ink(2)}/><circle cx="150" cy="230" r="46" fill="${C.mustard}" ${ink(2)}/><circle cx="150" cy="230" r="12" fill="${C.brick}" ${ink(2)}/>` +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return `<path d="M${n(150 + Math.cos(a) * 12)} ${n(230 + Math.sin(a) * 12)} L${n(150 + Math.cos(a) * 82)} ${n(230 + Math.sin(a) * 82)}" ${ink(2)}/>`;
    }).join('') +
    Array.from({ length: 4 }, (_, i) => {
      const a = (i / 4) * Math.PI * 2 - Math.PI / 4;
      return starShape(150 + Math.cos(a) * 64, 230 + Math.sin(a) * 64, 7, 3, 4, C.brick, 1);
    }).join('') +
    sphinx(150, 134, 0.9, C.mustard, C.blue, 1) +
    sword(160, 100, 52, 0, 0.6) +
    `<path d="M62 150 q-18 30 0 54 q18 26 -2 56 q-16 24 4 50" fill="none" stroke="${C.ink}" stroke-width="9"/><path d="M62 150 q-18 30 0 54 q18 26 -2 56 q-16 24 4 50" fill="none" stroke="${C.green}" stroke-width="5"/><path d="M58 146 l6 -8 l6 8 Z" fill="${C.green}" ${ink(1.4)}/>` +
    person({ x: 232, y: 352, h: 120, tunic: true, robe: C.brick, legs: C.brick, skin: C.brick, hair: C.brick, left: [214, 296], right: [244, 278] }) +
    `<path d="M226 256 L232 236 L238 256 M236 262 l16 6 l-14 4 Z" fill="${C.brick}" ${ink(1.4)}/>` +
    fourBeings(),

  // XI Justice: crowned between pillars, sword upright and scales in balance.
  () =>
    sky(C.greyPale) +
    `<rect x="60" y="40" width="180" height="374" fill="${C.purple}" ${ink(2)}/>` +
    pillar(46, 414, 340, 40, C.stone) +
    pillar(254, 414, 340, 40, C.stone) +
    throne(150, 404, 300, C.stone, C.mustard) +
    person({ x: 150, y: 404, h: 300, pose: 'sit', robe: C.brick, mantle: C.green, skin: SKIN[1], hair: HAIR[1], head: 'crown', right: [200, 214], left: [100, 236] }) +
    sword(200, 226, 136, 0, 1) +
    scales(100, 236, 1),

  // XII The Hanged Man: hanging calmly by one foot from a living tree, a halo round his head.
  () =>
    sky(C.bluePale) +
    `<path d="M66 414 V60 M234 414 V60" ${ink(16)}/><path d="M66 414 V60 M234 414 V60" stroke="${C.brownPale}" stroke-width="10"/><path d="M52 56 H248" ${ink(18)}/><path d="M52 56 H248" stroke="${C.brownPale}" stroke-width="12"/>` +
    [70, 110, 190, 230].map((x) => `<path d="M${x} 50 q6 -14 14 -6 q-4 10 -14 6 Z" fill="${C.green}" ${ink(1.2)}/>`).join('') +
    `<path d="M150 62 V84" ${ink(3)}/>` +
    `<g transform="rotate(180 150 230)">${person({ x: 150, y: 374, h: 280, tunic: true, robe: C.blue, belt: C.mustard, legs: C.brick, shoes: C.mustard, skin: SKIN[0], hair: HAIR[2], head: 'halo', headColor: C.yellow, left: [128, 222], right: [172, 222], stride: 0 })}</g>` +
    `<path d="M150 62 L150 96" ${ink(2)}/>` +
    ground(400, C.sage, false),

  // XIII Death: a skeleton in black armour on a white horse, the sun rising between towers.
  () =>
    sky(C.greyPale, 300) +
    sun(240, 296, 24, false, 14) +
    `<rect x="204" y="210" width="16" height="90" fill="${C.stone}" ${ink(1.6)}/><rect x="260" y="210" width="16" height="90" fill="${C.stone}" ${ink(1.6)}/>` +
    water(296, C.blue, 330) +
    ground(330, C.sage) +
    horse(116, 404, 1.55, C.white, C.greyPale, 1) +
    saddle(116, 404, 1.55, C.brick, 1) +
    person({ x: 110, y: 330, h: 170, pose: 'ride', robe: C.ink, armour: true, legs: C.ink, skull: true, head: 'none', left: [92, 262], right: [140, 232] }) +
    `<path d="M140 250 L150 70" ${ink(4)}/><path d="M150 72 L236 84 L232 150 L146 140 Z" fill="${C.ink}" ${ink(2)}/>${rose(192, 112, 18, C.white)}` +
    person({ x: 236, y: 404, h: 130, pose: 'kneel', robe: C.mustard, skin: SKIN[0], hair: HAIR[2], long: true, left: [220, 326], right: [230, 328] }),

  // XIV Temperance: a winged figure pouring water between two cups, one foot in the pool.
  () =>
    sky(C.bluePale, 300) +
    `<path d="M196 300 Q220 240 250 210" fill="none" stroke="${C.cream}" stroke-width="10"/>` +
    mountains(300, C.white, 19, 2, 90) +
    sun(250, 196, 14, false, 10) +
    ground(300, C.sage) +
    `<path d="M18 320 Q100 314 150 330 V414 H18 Z" fill="${C.blue}" ${ink(2)}/>` +
    person({ x: 150, y: 400, h: 300, robe: C.white, wings: C.red, skin: SKIN[0], hair: HAIR[2], long: true, head: 'halo', headColor: C.yellow, left: [102, 220], right: [198, 272] }) +
    `<path d="M136 172 L164 172 L150 196 Z" fill="${C.mustard}" ${ink(1.6)}/>` +
    cup(98, 208, 0.8) +
    cup(198, 260, 0.8) +
    `<path d="M106 194 Q160 210 194 246" fill="none" stroke="${C.blue}" stroke-width="4"/>` +
    [230, 254].map((x) => `<path d="M${x} 414 V370" ${ink(1.4)}/><path d="M${x} 370 q-8 -4 -6 -14 q6 2 6 8 q0 -8 6 -8 q2 10 -6 14 Z" fill="${C.purple}" ${ink(1.2)}/>`).join(''),

  // XV The Devil: a horned, bat-winged figure on a block, two chained figures below.
  () =>
    `<rect x="18" y="18" width="264" height="396" fill="${C.ink}"/><rect x="18" y="18" width="264" height="396" fill="${hatch(6, 30)}" opacity="0.25"/>` +
    `<g stroke="${C.white}">${starShape(150, 52, 22, 9, 5, 'none', 2, Math.PI / 2).replace(/stroke="[^"]*"/, '')}</g>` +
    person({ x: 150, y: 270, h: 220, pose: 'sit', robe: C.redDeep, wings: C.grey, skin: C.brownPale, hair: C.ink, beard: C.ink, head: 'horns', headColor: C.greyPale, right: [200, 104], left: [96, 196] }) +
    `<path d="M200 104 v-12 M204 106 v-12" ${ink(3)}/>` +
    `<path d="M96 196 L80 240" ${ink(5)}/><path d="M96 196 L80 240" stroke="${C.brownPale}" stroke-width="3"/><path d="M80 240 q-12 16 4 22 q14 -8 -4 -22 Z" fill="${C.orange}" ${ink(1.4)}/>` +
    `<rect x="104" y="270" width="92" height="52" fill="${C.stone}" ${ink()}/>${shade('M160 270 H196 V322 H160 Z', 0.4)}<circle cx="150" cy="290" r="5" fill="none" stroke="${C.white}" stroke-width="2"/>` +
    `<path d="M146 294 Q120 320 92 312 M154 294 Q180 320 208 312" fill="none" stroke="${C.greyPale}" stroke-width="2.4" stroke-dasharray="4 2"/>` +
    person({ x: 80, y: 404, h: 150, tunic: true, robe: C.brownPale, legs: SKIN[1], skin: SKIN[1], hair: HAIR[1], head: 'horns', headColor: C.greyPale, left: [64, 360], right: [96, 360] }) +
    person({ x: 220, y: 404, h: 144, tunic: true, robe: C.rose, legs: SKIN[0], skin: SKIN[0], hair: HAIR[2], long: true, head: 'horns', headColor: C.greyPale, left: [204, 360], right: [236, 360] }) +
    `<path d="M66 380 q-14 6 -10 20 M234 380 q14 6 10 20" fill="none" ${ink(2.6)}/>`,

  // XVI The Tower: struck by lightning, its crown thrown down, two figures falling.
  () =>
    sky(C.night) +
    stars(16, 6, 30, 120, C.white) +
    cloud(56, 70, 1.2, C.grey) +
    cloud(250, 60, 1.1, C.grey) +
    `<path d="M70 414 Q90 350 120 340 H180 Q210 350 230 414 Z" fill="${C.stone}" ${ink()}/>${shade('M150 340 H180 Q210 350 230 414 H150 Z', 0.4)}` +
    `<rect x="112" y="130" width="76" height="212" fill="${C.greyPale}" ${ink()}/>${shade('M160 130 H188 V342 H160 Z', 0.35)}` +
    [170, 230, 290].map((y, i) => `<rect x="${i % 2 ? 138 : 128}" y="${y}" width="${i % 2 ? 24 : 16}" height="26" rx="${i % 2 ? 12 : 8}" fill="${C.ink}"/><path d="M${i % 2 ? 150 : 136} ${y + 10} q-8 -14 0 -26 q8 14 0 26 Z" fill="${C.orange}" ${ink(1.2)}/>`).join('') +
    `<g transform="rotate(24 210 112)"><path d="${poly([[176, 130], [176, 104], [190, 116], [210, 96], [230, 116], [244, 104], [244, 130]], true)}" fill="${C.mustard}" ${ink(2)}/></g>` +
    `<path d="${poly([[240, 18], [196, 82], [214, 84], [180, 128], [232, 72], [214, 70], [258, 18]], true)}" fill="${C.yellow}" ${ink(2)}/>` +
    Array.from({ length: 10 }, (_, i) => `<path d="M${n(40 + (i % 5) * 52 + (i > 4 ? 20 : 0))} ${n(140 + Math.floor(i / 5) * 90 + (i % 3) * 12)} l-4 8 h8 Z" fill="${C.yellow}" ${ink(1)}/>`).join('') +
    `<g transform="rotate(150 70 260)">${person({ x: 70, y: 300, h: 130, tunic: true, robe: C.blue, mantle: C.brick, legs: C.brick, skin: SKIN[0], hair: HAIR[0], head: 'crown', left: [44, 240], right: [96, 240] })}</g>` +
    `<g transform="rotate(-150 232 280)">${person({ x: 232, y: 320, h: 120, tunic: true, robe: C.brick, legs: C.blue, skin: SKIN[1], hair: HAIR[1], left: [210, 262], right: [256, 262] })}</g>`,

  // XVII The Star: a great star above seven small ones; a kneeling figure pours water.
  () =>
    sky(C.navy, 300) +
    starShape(150, 82, 50, 18, 8, C.yellow, 2) +
    [[52, 60], [248, 60], [60, 150], [240, 150], [100, 200], [200, 200], [150, 168]].map(([x, y]) => starShape(x, y, 14, 5, 8, C.white, 1.4)).join('') +
    hills(300, C.sage, 27, 18) +
    tree(246, 300, 90, C.green) +
    `<path d="M238 226 q8 -10 16 -4 q-2 8 -12 8 Z" fill="${C.brick}" ${ink(1.2)}/>` +
    `<path d="M18 340 Q80 326 170 344 Q200 370 140 414 H18 Z" fill="${C.blue}" ${ink(2)}/>` +
    person({ x: 166, y: 396, h: 250, pose: 'kneel', robe: C.bluePale, mantle: C.white, skin: SKIN[0], hair: HAIR[2], long: true, left: [118, 320], right: [212, 312] }) +
    `<path d="M110 314 q-8 -10 2 -18 h10 q10 8 2 18 Z" fill="${C.brick}" ${ink(1.6)}/><path d="M110 322 Q100 344 96 360" fill="none" stroke="${C.white}" stroke-width="4"/>` +
    `<path d="M206 306 q-8 -10 2 -18 h10 q10 8 2 18 Z" fill="${C.brick}" ${ink(1.6)}/><path d="M222 312 Q236 340 228 386 M222 312 Q246 340 250 384" fill="none" stroke="${C.white}" stroke-width="3"/>`,

  // XVIII The Moon: a full moon with a crescent face over two towers, a dog and a wolf, a crayfish from the pool.
  () =>
    sky(C.navy, 300) +
    sun(150, 92, 44, false, 24) +
    `<circle cx="150" cy="92" r="44" fill="${C.bluePale}" ${ink()}/>${crescent(150, 92, 36, C.yellow)}<path d="M138 82 q6 -4 10 0 M146 110 q6 2 8 -2" fill="none" ${ink(1.2)}/>` +
    Array.from({ length: 8 }, (_, i) => `<path d="M${76 + i * 20} ${160 + (i % 3) * 10} l-4 9 h8 Z" fill="${C.yellow}" ${ink(1)}/>`).join('') +
    mountains(300, C.bluePale, 41, 3, 70) +
    [44, 256].map((x) => `<rect x="${x - 16}" y="190" width="32" height="130" fill="${C.stone}" ${ink(2)}/><path d="M${x - 20} 190 L${x} 168 L${x + 20} 190 Z" fill="${C.brick}" ${ink(1.8)}/><rect x="${x - 5}" y="214" width="10" height="16" fill="${C.ink}"/>`).join('') +
    ground(300, C.sage) +
    `<path d="M150 300 Q120 330 160 350 Q190 368 150 414" fill="none" stroke="${C.cream}" stroke-width="12"/><path d="M150 300 Q120 330 160 350 Q190 368 150 414" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="3 5"/>` +
    dog(74, 362, 1.25, C.white, 1, true) +
    dog(226, 362, 1.25, C.grey, -1, true) +
    `<path d="M70 380 Q150 368 230 380 Q236 414 230 414 H70 Q64 414 70 380 Z" fill="${C.blue}" ${ink(2)}/>` +
    crayfish(150, 398, 1.1),

  // XIX The Sun: a radiant sun, sunflowers over a wall, a child on a white horse with a red banner.
  () =>
    sky(C.blue) +
    sun(150, 92, 52, true, 20) +
    wall(234, 300) +
    [50, 90, 130, 170, 210, 250].map((x, i) => sunflower(x, 222 - (i % 2) * 12, 12, 26)).join('') +
    ground(300, C.sage) +
    `<path d="M200 230 L196 380" ${ink(4)}/><path d="M200 230 Q250 240 268 290 Q246 270 222 300 Q230 268 200 262 Z" fill="${C.brick}" ${ink(2)}/>` +
    horse(130, 406, 1.5, C.white, C.greyPale, 1) +
    person({ x: 126, y: 334, h: 140, pose: 'ride', robe: C.white, legs: SKIN[0], skin: SKIN[0], hair: HAIR[2], head: 'wreath', headColor: C.green, left: [96, 268], right: [196, 262] }) +
    rose(126, 220, 4, C.red),

  // XX Judgement: an angel sounds the trumpet; figures rise from their coffins over the water.
  () =>
    sky(C.bluePale, 300) +
    mountains(300, C.white, 51, 4, 90) +
    cloud(150, 196, 2.2) +
    person({ x: 160, y: 214, h: 150, robe: C.white, wings: C.red, skin: SKIN[0], hair: HAIR[2], long: true, head: 'halo', headColor: C.yellow, left: [120, 156], right: [136, 166] }) +
    `<path d="M126 156 L62 196 L58 186 Z" fill="${C.mustard}" ${ink(1.6)}/><path d="M60 180 q-10 6 -2 20 q8 -4 2 -20 Z" fill="${C.mustard}" ${ink(1.4)}/><path d="M92 176 L100 202 L68 212 L62 192 Z" fill="${C.white}" ${ink(1.4)}/><path d="M81 180 V208 M66 194 H96" stroke="${C.red}" stroke-width="3"/>` +
    water(300, C.blue) +
    [70, 150, 230].map((x, i) => {
      const h = i === 1 ? 110 : 150;
      return `<rect x="${x - 34}" y="372" width="68" height="28" fill="${C.grey}" ${ink(2)}/>` + person({ x, y: 384, h, robe: [C.greyPale, C.white, C.greyPale][i], skin: SKIN[i], hair: HAIR[i], long: i === 2, left: [x - 30, 384 - h * 0.9], right: [x + 30, 384 - h * 0.9] }) + `<rect x="${x - 34}" y="384" width="68" height="18" fill="${C.grey}" ${ink(2)}/>`;
    }).join(''),

  // XXI The World: a dancing figure within a laurel wreath, the four beings at the corners.
  () =>
    sky(C.blue) +
    wreath(150, 220, 72, 136, 40) +
    `<path d="M140 84 q10 -8 20 0 q-10 8 -20 0 Z M140 356 q10 -8 20 0 q-10 8 -20 0 Z" fill="${C.brick}" ${ink(1.4)}/>` +
    person({ x: 150, y: 330, h: 230, robe: C.purple, mantle: C.bluePale, skin: SKIN[0], hair: HAIR[1], long: true, left: [104, 200], right: [196, 236] }) +
    wand(98, 220, 110, 178, 5, 0) +
    wand(190, 256, 204, 214, 5, 0) +
    fourBeings(),
];

export function majors(): Record<string, string> {
  const out: Record<string, string> = {};
  MAJORS.forEach((draw, i) => {
    out[`major-${i}`] = card({ label: ROMAN[i], title: TITLES[i], body: draw() });
  });
  return out;
}

