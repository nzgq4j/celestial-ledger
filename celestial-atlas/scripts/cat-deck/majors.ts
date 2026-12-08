// The 22 Major Arcana. Storybook cats play every archetype, and each card
// keeps its traditional symbols in a soft, rounded form.
import { emblem } from './emblems.ts';
import {
  band,
  beast,
  C,
  card,
  cat,
  circle,
  cloud,
  COATS,
  cottage,
  crayfish,
  ellipse,
  flowers,
  ground,
  heart,
  hills,
  inked,
  moon,
  mountains,
  n,
  paw,
  poly,
  rrect,
  sittingCat,
  sky,
  sparkle,
  star,
  stars,
  sun,
  tower,
  tree,
  tufts,
  water,
} from './lib.ts';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/* ---------- Props ---------- */

/** A straight staff from (x1, y1) to (x2, y2). */
const staff = (x1: number, y1: number, x2: number, y2: number, color: string = C.wood, w = 5): string => band(`M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}`, color, w);

/** An upright sword with its point at the top. */
function sword(x: number, tip: number, len: number): string {
  const blade = inked(`M${n(x)} ${n(tip)} L${n(x + 5)} ${n(tip + 10)} V${n(tip + len)} H${n(x - 5)} V${n(tip + 10)} Z`, '#eef0f6');
  const guard = inked(rrect(x - 16, tip + len, 32, 6, 3), C.butter);
  const grip = inked(rrect(x - 3.5, tip + len + 6, 7, 18, 3), C.rose);
  return blade + `<path d="M${n(x)} ${n(tip + 10)} V${n(tip + len - 4)}" stroke="${C.stoneDeep}" stroke-width="1"/>` + guard + grip + circle(x, tip + len + 27, 5, C.lilac);
}

const infinity = (x: number, y: number, s: number): string =>
  `<path d="M${n(x)} ${n(y)} C${n(x - 6 * s)} ${n(y - 8 * s)} ${n(x - 16 * s)} ${n(y - 8 * s)} ${n(x - 16 * s)} ${n(y)} C${n(x - 16 * s)} ${n(y + 8 * s)} ${n(x - 6 * s)} ${n(y + 8 * s)} ${n(x)} ${n(y)} C${n(x + 6 * s)} ${n(y - 8 * s)} ${n(x + 16 * s)} ${n(y - 8 * s)} ${n(x + 16 * s)} ${n(y)} C${n(x + 16 * s)} ${n(y + 8 * s)} ${n(x + 6 * s)} ${n(y + 8 * s)} ${n(x)} ${n(y)} Z" fill="none" stroke="${C.ink}" stroke-width="${n(2.4 * s)}"/>` +
  `<path d="M${n(x)} ${n(y)} C${n(x - 6 * s)} ${n(y - 8 * s)} ${n(x - 16 * s)} ${n(y - 8 * s)} ${n(x - 16 * s)} ${n(y)} C${n(x - 16 * s)} ${n(y + 8 * s)} ${n(x - 6 * s)} ${n(y + 8 * s)} ${n(x)} ${n(y)} C${n(x + 6 * s)} ${n(y - 8 * s)} ${n(x + 16 * s)} ${n(y - 8 * s)} ${n(x + 16 * s)} ${n(y)} C${n(x + 16 * s)} ${n(y + 8 * s)} ${n(x + 6 * s)} ${n(y + 8 * s)} ${n(x)} ${n(y)} Z" fill="none" stroke="${C.butter}" stroke-width="${n(1.2 * s)}"/>`;

/** A pillar with a letter on it. */
function pillar(x: number, base: number, h: number, fill: string, letter: string, textColor: string): string {
  return (
    inked(rrect(x - 16, base - h, 32, h, 3), fill) +
    inked(rrect(x - 21, base - h - 10, 42, 12, 4), fill) +
    inked(rrect(x - 21, base - 10, 42, 10, 3), fill) +
    `<text x="${x}" y="${base - h + 34}" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-weight="700" fill="${textColor}">${letter}</text>`
  );
}

function key(x: number, y: number, rot: number, fill: string): string {
  return `<g transform="rotate(${rot} ${x} ${y})">${inked(`M${x - 3} ${y - 30} H${x + 3} V${y + 10} H${x - 3} Z`, fill)}${circle(x, y - 36, 8, fill)}${circle(x, y - 36, 3, C.cream)}${inked(`M${x + 3} ${y} H${x + 11} V${y + 5} H${x + 3} Z M${x + 3} ${y + 8} H${x + 9} V${y + 12} H${x + 3} Z`, fill)}</g>`;
}

/** A balance with two pans hanging from a crossbar held at (x, y). */
function scales(x: number, y: number): string {
  const pan = (px: number) => `<path d="M${px} ${y + 4} L${px - 14} ${y + 30} M${px} ${y + 4} L${px + 14} ${y + 30}" stroke="${C.ink}" stroke-width="1" fill="none"/>` + inked(`M${px - 17} ${y + 30} Q${px} ${y + 42} ${px + 17} ${y + 30} Z`, C.butter);
  return inked(rrect(x - 30, y - 1, 60, 5, 2.5), C.butterDeep) + pan(x - 28) + pan(x + 28) + circle(x, y - 4, 4, C.butter);
}

function lantern(x: number, y: number): string {
  return `<circle cx="${x}" cy="${y + 10}" r="22" fill="${C.butter}" opacity="0.35"/>` + inked(`M${x - 4} ${y - 8} Q${x} ${y - 14} ${x + 4} ${y - 8}`, 'none') + inked(rrect(x - 9, y - 6, 18, 26, 5), C.cream) + star(x, y + 7, 6, C.butter, 6) + inked(rrect(x - 11, y + 18, 22, 5, 2), C.wood);
}

function flag(x: number, top: number, len: number, cloth: string, mark: string): string {
  return staff(x, top, x, top + len, C.wood, 4) + inked(`M${x + 2} ${top + 4} Q${x + 24} ${top} ${x + 46} ${top + 8} Q${x + 40} ${top + 20} ${x + 46} ${top + 32} Q${x + 24} ${top + 26} ${x + 2} ${top + 32} Z`, cloth) + mark;
}

function cardboardBox(x: number, base: number, w: number, h: number): string {
  return inked(`M${x - w / 2} ${base} V${base - h} H${x + w / 2} V${base} Z`, '#d6b386') + inked(`M${x - w / 2} ${base - h} L${x - w / 2 - 10} ${base - h - 12} L${x - 4} ${base - h - 8} Z M${x + w / 2} ${base - h} L${x + w / 2 + 10} ${base - h - 12} L${x + 4} ${base - h - 8} Z`, '#e2c49a');
}

function sunflower(x: number, base: number, h: number): string {
  let petals = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    petals += ellipse(x + Math.cos(a) * 9, base - h + Math.sin(a) * 9, 6, 3.2, C.butter, (a * 180) / Math.PI);
  }
  return staff(x, base, x, base - h, C.sageDeep, 3) + ellipse(x + 6, base - h * 0.5, 7, 3.5, C.sage, -30) + petals + circle(x, base - h, 6, C.wood);
}

function wall(y: number): string {
  let out = inked(`M20 ${y} H280 V${y + 34} H20 Z`, C.stone);
  for (let row = 0; row < 2; row++) for (let x = 20 + (row ? 0 : 16); x < 280; x += 32) out += `<path d="M${x} ${y + row * 17} v17" stroke="${C.stoneDeep}" stroke-width="1"/>`;
  return out + `<path d="M20 ${y + 17} H280" stroke="${C.stoneDeep}" stroke-width="1"/>`;
}

function rays(cx: number, cy: number, r0: number, r1: number, count: number, color: string): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    d += `M${n(cx + Math.cos(a) * r0)} ${n(cy + Math.sin(a) * r0)} L${n(cx + Math.cos(a) * r1)} ${n(cy + Math.sin(a) * r1)} `;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
}

function flames(x: number, base: number, s: number): string {
  return inked(`M${n(x - 10 * s)} ${n(base)} Q${n(x - 14 * s)} ${n(base - 14 * s)} ${n(x - 4 * s)} ${n(base - 26 * s)} Q${n(x - 2 * s)} ${n(base - 14 * s)} ${n(x + 3 * s)} ${n(base - 16 * s)} Q${n(x + 2 * s)} ${n(base - 28 * s)} ${n(x + 10 * s)} ${n(base - 34 * s)} Q${n(x + 16 * s)} ${n(base - 14 * s)} ${n(x + 10 * s)} ${n(base)} Z`, C.ginger) + inked(`M${n(x - 4 * s)} ${n(base)} Q${n(x - 6 * s)} ${n(base - 8 * s)} ${n(x + 1 * s)} ${n(base - 14 * s)} Q${n(x + 7 * s)} ${n(base - 6 * s)} ${n(x + 4 * s)} ${n(base)} Z`, C.butter);
}

function bolt(x: number, y: number, s: number): string {
  return inked(poly([[x, y], [x + 26 * s, y + 46 * s], [x + 12 * s, y + 48 * s], [x + 34 * s, y + 92 * s], [x - 2 * s, y + 52 * s], [x + 12 * s, y + 50 * s], [x - 8 * s, y + 4 * s]].map(([a, b]) => [a, b] as [number, number]), true), C.butter);
}

/* ---------- The cards ---------- */

const MAJORS: Array<() => string> = [
  // 0 The Fool: a tabby strolls toward the cliff edge with a bindle and a flower.
  () =>
    sky('day', 460) +
    sun(226, 72, 22) +
    cloud(70, 90, 0.9) +
    mountains(300, 3, C.lilac, 90) +
    inked('M20 330 Q120 316 196 328 L212 344 L232 460 H20 Z', C.sage) +
    inked('M196 328 L212 344 L232 460 H280 V420 Q250 400 236 360 Z', C.stoneDeep) +
    tufts(4, 18, 340, 456) +
    flowers(5, 10, 350, 450) +
    staff(110, 300, 196, 178, C.wood, 5) +
    inked('M188 176 Q206 160 214 182 Q206 200 190 192 Z', C.rose) +
    `<path d="M196 174 l4 8 l6 -6" fill="none" stroke="${C.cream}" stroke-width="1.5"/>` +
    cat({ x: 140, y: 396, h: 220, coat: COATS.tabby, trim: C.butter, stride: 12, hat: 'flowers', left: [96, 262], right: [176, 230], tail: -1 }) +
    staff(96, 262, 82, 238, C.sageDeep, 2.4) +
    circle(80, 234, 6, C.rose) +
    circle(80, 234, 2.4, C.butter) +
    beast('mouse', 196, 398, 1.6, C.stone, 1),

  // I The Magician: a grey cat raises a wand above a table with the four suit emblems.
  () =>
    sky('warm', 460) +
    ground(372, C.sage) +
    flowers(11, 16, 380, 456, [C.rose, C.cream, C.butter]) +
    `<path d="M20 60 Q60 40 90 70 M210 70 Q240 40 280 60" stroke="${C.rose}" stroke-width="4" fill="none" opacity="0.5"/>` +
    infinity(150, 66, 1.4) +
    cat({ x: 150, y: 340, h: 230, coat: COATS.grey, robe: C.rose, trim: C.butter, hat: 'none', left: [104, 306], right: [196, 146] }) +
    staff(196, 162, 206, 104, C.cream, 5) +
    circle(206, 102, 5, C.butter) +
    `<path d="M104 306 L100 320" stroke="${C.ink}" stroke-width="1.4"/>` +
    inked('M38 342 H262 V362 H38 Z', C.wood) +
    inked('M50 362 V430 M250 362 V430', 'none') +
    band('M52 362 V430', C.woodDeep, 6) +
    band('M248 362 V430', C.woodDeep, 6) +
    emblem('wands', 70, 324, 0.55) +
    emblem('cups', 120, 330, 0.7) +
    emblem('swords', 182, 318, 0.55) +
    emblem('pentacles', 232, 330, 0.7),

  // II The High Priestess: a black cat in a moon veil between two pillars.
  () =>
    sky('night', 460) +
    stars(22, 28, 30, 230, C.cream) +
    inked('M64 120 H236 V420 H64 Z', C.lilac) +
    [90, 130, 170, 210].map((x, i) => circle(x, 150 + (i % 2) * 30, 7, C.blush)).join('') +
    pillar(46, 430, 300, C.nightDeep, 'B', C.cream) +
    pillar(254, 430, 300, C.cream, 'J', C.ink) +
    cat({ x: 150, y: 424, h: 250, coat: COATS.black, robe: C.sky, trim: C.cream, pose: 'sit', hat: 'veil', hatColor: C.cream, left: [118, 330], right: [182, 330] }) +
    inked(rrect(122, 318, 56, 22, 8), C.cream) +
    `<text x="150" y="334" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="${C.ink}">TORA</text>` +
    inked('M20 424 H280 V460 H20 Z', C.skyDeep) +
    moon(150, 442, 13, C.butter, false),

  // III The Empress: a cream cat with a crown of stars in a garden of wheat and flowers.
  () =>
    sky('warm', 460) +
    sun(240, 66, 18) +
    tree(60, 270, 0.9, C.sage, C.rose) +
    tree(246, 280, 0.7, C.sageDeep) +
    water(260, C.sky, 300, 160, 280) +
    hills(290, C.sage, 31, 10) +
    [40, 64, 236, 260].map((x) => staff(x, 456, x, 380, C.butterDeep, 2) + ellipse(x, 376, 4, 10, C.butter)).join('') +
    flowers(33, 18, 390, 456, [C.rose, C.butter, C.cream]) +
    cat({ x: 150, y: 430, h: 250, coat: COATS.cream, robe: C.blush, trim: C.rose, pose: 'sit', hat: 'stars', hatColor: C.butter, left: [96, 350], right: [196, 300] }) +
    staff(196, 318, 202, 228, C.butterDeep, 4) +
    circle(202, 224, 7, C.butter) +
    inked('M72 330 Q96 318 120 330 Q120 366 96 380 Q72 366 72 330 Z', C.rose) +
    `<path d="M88 344 h16 M96 336 v16" stroke="${C.cream}" stroke-width="2.4" stroke-linecap="round"/>`,

  // IV The Emperor: a ginger cat with small ram horns on a stone throne, holding orb and sceptre.
  () =>
    sky('dawn', 460) +
    mountains(310, 41, C.ginger, 140, false) +
    ground(400, C.stoneDeep) +
    inked('M78 430 V150 Q78 118 110 118 H190 Q222 118 222 150 V430 Z', C.stone) +
    [96, 204].map((x) => circle(x, 144, 9, C.butter) + inked(`M${x - 6} 140 q-6 -10 0 -14 M${x + 6} 140 q6 -10 0 -14`, 'none')).join('') +
    inked(rrect(64, 290, 22, 140, 8), C.stoneDeep) +
    inked(rrect(214, 290, 22, 140, 8), C.stoneDeep) +
    cat({ x: 150, y: 430, h: 260, coat: COATS.ginger, robe: C.roseDeep, trim: C.butter, cloak: C.rose, pose: 'sit', hat: 'crown', left: [100, 300], right: [200, 262] }) +
    staff(200, 280, 204, 190, C.butterDeep, 5) +
    inked('M196 192 L204 174 L212 192 Z', C.butter) +
    circle(204, 174, 5, C.butter) +
    circle(100, 286, 12, C.butter) +
    `<path d="M100 274 v-8 M95 268 h10" stroke="${C.ink}" stroke-width="1.8"/>`,

  // V The Hierophant: a grey cat in the triple crown blesses two kittens; crossed keys below.
  () =>
    sky('mint', 460) +
    pillar(52, 380, 260, C.stone, '', C.ink) +
    pillar(248, 380, 260, C.stone, '', C.ink) +
    ground(380, C.stoneDeep) +
    inked('M20 380 H280 V460 H20 Z', '#d9cfbd') +
    cat({ x: 150, y: 352, h: 240, coat: COATS.grey, robe: C.rose, trim: C.butter, cloak: C.roseDeep, pose: 'sit', hat: 'triple', hatColor: C.butter, left: [98, 260], right: [196, 214] }) +
    staff(98, 300, 98, 166, C.butterDeep, 4) +
    inked('M86 172 H110 M86 184 H110 M90 196 H106', 'none') +
    `<path d="M88 170 H108 M88 182 H108 M92 194 H104" stroke="${C.butter}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M190 206 v-16 M197 204 v-18" stroke="${C.ink}" stroke-width="1.6" stroke-linecap="round"/>` +
    key(134, 400, -30, C.butter) +
    key(166, 400, 30, C.stone) +
    sittingCat(76, 450, 1.05, COATS.calico, 'closed') +
    sittingCat(224, 450, 1.05, COATS.tuxedo, 'closed'),

  // VI The Lovers: two cats under an angel cat and the sun, between two trees.
  () =>
    sky('day', 460) +
    sun(150, 64, 26) +
    cat({ x: 150, y: 226, h: 140, coat: COATS.white, robe: C.lilac, trim: C.butter, wings: C.blush, hat: 'halo', eyes: 'closed', left: [114, 158], right: [186, 158] }) +
    cloud(150, 230, 1.6) +
    mountains(370, 61, C.lilac, 60) +
    hills(370, C.sage, 62, 8) +
    tree(46, 440, 0.85, C.sageDeep, C.rose) +
    tree(256, 440, 0.85, C.sage, C.butter) +
    `<path d="M240 360 q10 -10 22 -8" stroke="${C.sageDeep}" stroke-width="3" fill="none"/>` +
    cat({ x: 102, y: 450, h: 190, coat: COATS.calico, trim: C.rose, stride: 4, hat: 'flowers', left: [74, 380], right: [134, 344], tail: -1 }) +
    cat({ x: 198, y: 450, h: 196, coat: COATS.tuxedo, trim: C.sky, stride: 4, left: [166, 344], right: [228, 380] }) +
    heart(150, 340, 1.2, C.rose),

  // VII The Chariot: a tabby rides a cart under a starry canopy, pulled by a black cat and a white cat.
  () =>
    sky('day', 460) +
    cottage(60, 250, 0.9) +
    cottage(240, 254, 0.8, C.stone, C.lilacDeep) +
    hills(250, C.sage, 71, 8) +
    water(276, C.sky, 300) +
    ground(300, C.sage) +
    inked('M54 110 Q150 80 246 110 L246 124 H54 Z', C.night) +
    stars(72, 10, 96, 120, C.butter) +
    staff(66, 124, 66, 260, C.butterDeep, 5) +
    staff(234, 124, 234, 260, C.butterDeep, 5) +
    cat({ x: 150, y: 300, h: 190, coat: COATS.tabby, robe: C.sky, trim: C.butter, hat: 'crown', left: [104, 262], right: [196, 214] }) +
    staff(196, 226, 200, 162, C.butterDeep, 4) +
    star(200, 156, 8) +
    inked('M50 256 H250 V340 Q150 352 50 340 Z', C.stone) +
    inked('M130 270 Q150 262 170 270 Q170 300 150 310 Q130 300 130 270 Z', C.skyDeep) +
    `<path d="M140 284 q10 -10 20 0" stroke="${C.cream}" stroke-width="2" fill="none"/>` +
    circle(80, 344, 22, C.wood) +
    circle(80, 344, 7, C.butter) +
    circle(220, 344, 22, C.wood) +
    circle(220, 344, 7, C.butter) +
    sittingCat(94, 450, 1.15, COATS.black, 'closed') +
    sittingCat(206, 450, 1.15, COATS.white, 'closed'),

  // VIII Strength: a cream cat in a flower crown gently closes the lion's jaw.
  () =>
    sky('warm', 460) +
    mountains(290, 81, C.lilac, 70) +
    hills(300, C.sage, 82, 10) +
    flowers(83, 20, 320, 456) +
    infinity(124, 74, 1.3) +
    cat({ x: 110, y: 440, h: 270, coat: COATS.cream, robe: C.cream, trim: C.rose, hat: 'flowers', left: [212, 344], right: [236, 336] }) +
    `<path d="M70 250 Q60 320 84 420 M150 250 Q160 320 136 420" stroke="${C.rose}" stroke-width="4" fill="none" stroke-dasharray="1 8" stroke-linecap="round"/>` +
    beast('lion', 166, 448, 2.2, C.butter, 1) +
    circle(212, 344, 6.5, '#f3e3c8') +
    circle(236, 336, 6.5, '#f3e3c8'),

  // IX The Hermit: a hooded grey cat on a snowy peak holds a star lantern and a staff.
  () =>
    sky('night', 460) +
    stars(91, 30, 30, 260, C.cream) +
    moon(232, 72, 16, C.butter) +
    inked('M20 460 V380 L110 250 L170 300 L280 220 V460 Z', C.stone) +
    inked('M110 250 L132 282 L120 278 L108 290 L96 272 Z M280 220 L280 252 L266 244 L252 256 L248 242 Z', C.cream) +
    cat({ x: 140, y: 440, h: 280, coat: COATS.grey, robe: C.stoneDeep, trim: C.stone, hat: 'hood', hatColor: C.stoneDeep, left: [94, 290], right: [194, 268], eyes: 'closed' }) +
    staff(94, 160, 94, 440, C.wood, 6) +
    `<path d="M194 268 V250" stroke="${C.ink}" stroke-width="1.4"/>` +
    lantern(194, 252),

  // X Wheel of Fortune: a cat sits on top of a great wheel; emblems ride the clouds in each corner.
  () =>
    sky('dusk', 460) +
    cloud(64, 72, 1.3) +
    cloud(236, 72, 1.3) +
    cloud(64, 404, 1.3) +
    cloud(236, 404, 1.3) +
    emblem('wands', 64, 62, 0.5) +
    emblem('cups', 236, 62, 0.6) +
    emblem('swords', 64, 384, 0.48) +
    emblem('pentacles', 236, 396, 0.6) +
    circle(150, 270, 96, C.butter) +
    circle(150, 270, 80, C.cream) +
    circle(150, 270, 40, C.blush) +
    `<path d="${Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return `M${n(150 + Math.cos(a) * 40)} ${n(270 + Math.sin(a) * 40)} L${n(150 + Math.cos(a) * 80)} ${n(270 + Math.sin(a) * 80)}`;
    }).join(' ')}" stroke="${C.ink}" stroke-width="1.4"/>` +
    [0, 1, 2, 3].map((i) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 8;
      return heart(150 + Math.cos(a) * 88, 270 + Math.sin(a) * 88, 0.7, C.rose);
    }).join('') +
    circle(150, 270, 14, C.butter) +
    paw(150, 270, 1, C.rose) +
    sittingCat(150, 176, 1.25, COATS.blue, 'open', 'crown') +
    beast('mouse', 70, 286, 2, C.stone, 1) +
    beast('dog', 236, 300, 0.9, C.ginger, -1),

  // XI Justice: a calico cat between pillars holds an upright sword and scales.
  () =>
    sky('mint', 460) +
    inked('M50 110 Q150 70 250 110 V440 H50 Z', C.lilac) +
    pillar(46, 440, 300, C.stone, '', C.ink) +
    pillar(254, 440, 300, C.stone, '', C.ink) +
    ground(440, C.stoneDeep) +
    cat({ x: 150, y: 440, h: 270, coat: COATS.calico, robe: C.roseDeep, trim: C.butter, cloak: C.sage, pose: 'sit', hat: 'crown', left: [96, 300], right: [206, 296] }) +
    sword(206, 120, 152) +
    scales(96, 288),

  // XII The Hanged Man: a tabby hangs by one foot from a living branch, calm, with a halo.
  () =>
    sky('day', 460) +
    hills(400, C.sage, 121, 10) +
    flowers(122, 10, 420, 456) +
    staff(60, 460, 60, 80, C.wood, 10) +
    staff(240, 460, 240, 80, C.wood, 10) +
    staff(52, 86, 248, 86, C.wood, 10) +
    ellipse(60, 74, 16, 10, C.sage) +
    ellipse(240, 74, 16, 10, C.sage) +
    ellipse(150, 78, 12, 7, C.sage) +
    `<g transform="rotate(180 150 236)">${cat({ x: 150, y: 386, h: 300, coat: COATS.tabby, trim: C.sky, stride: 0, hat: 'halo', eyes: 'closed', left: [114, 222], right: [186, 222] })}</g>` +
    band('M150 86 V96', C.rose, 3),

  // XIII Death: a hooded black cat rides a white pony with a white-rose banner; a sunrise between two towers.
  () =>
    sky('dawn', 460) +
    sun(150, 300, 26, false) +
    tower(72, 320, 30, 90, C.stone, C.roseDeep) +
    tower(228, 320, 30, 90, C.stone, C.roseDeep) +
    water(300, C.sky, 340) +
    ground(340, C.sageDeep) +
    beast('horse', 140, 446, 1.7, C.white, 1) +
    cat({ x: 136, y: 384, h: 160, coat: COATS.black, robe: C.night, trim: C.stone, pose: 'sit', hat: 'hood', hatColor: C.nightDeep, left: [170, 340], right: [86, 244], eyes: 'closed' }) +
    staff(86, 244, 86, 410, C.wood, 4) +
    inked('M88 120 Q118 112 142 124 Q134 146 142 168 Q118 158 88 166 Z', C.nightDeep) +
    staff(86, 116, 86, 244, C.wood, 4) +
    [0, 1, 2, 3, 4].map((i) => ellipse(114 + Math.cos(i * 1.26) * 7, 144 + Math.sin(i * 1.26) * 7, 5, 3.4, C.white, i * 72)).join('') +
    circle(114, 144, 3, C.butter) +
    cat({ x: 232, y: 452, h: 110, coat: COATS.ginger, robe: C.rose, trim: C.butter, pose: 'kneel', hat: 'crown', eyes: 'closed', left: [218, 420], right: [246, 420] }),

  // XIV Temperance: a winged cat pours between two cups, one foot in a pond; a path leads to the mountains.
  () =>
    sky('day', 460) +
    mountains(320, 141, C.lilac, 90) +
    sun(214, 236, 18, false) +
    hills(330, C.sage, 142, 6) +
    `<path d="M214 330 Q190 360 214 460" stroke="${C.stone}" stroke-width="14" fill="none"/>` +
    water(380, C.sky, 460, 20, 150) +
    flowers(143, 8, 360, 450, [C.butter, C.lilac]) +
    cat({ x: 150, y: 440, h: 270, coat: COATS.white, robe: C.cream, trim: C.sky, wings: C.blush, hat: 'halo', eyes: 'closed', left: [100, 296], right: [202, 344] }) +
    emblem('cups', 100, 294, 0.85, -30) +
    emblem('cups', 202, 350, 0.85, 10) +
    `<path d="M110 300 Q150 312 196 338" stroke="${C.skyDeep}" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    heart(150, 206, 0.9, C.butter),

  // XV The Devil: a dark cat with tiny horns and bat wings on a pedestal; two small cats loosely tied with ribbons.
  () =>
    sky('night', 460) +
    stars(151, 16, 30, 160, C.lilac) +
    star(150, 70, 18, C.butter).replace('<path', `<path transform="rotate(180 150 70)"`) +
    inked('M86 300 H214 V340 H86 Z', C.nightDeep) +
    cat({ x: 150, y: 300, h: 190, coat: COATS.black, robe: C.roseDeep, trim: C.butter, wings: C.lilacDeep, pose: 'sit', hat: 'horns', left: [102, 240], right: [198, 196] }) +
    flames(102, 240, 0.7) +
    ground(430, C.nightDeep) +
    `<path d="M120 334 Q100 380 92 404 M180 334 Q200 380 208 404" stroke="${C.rose}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
    cat({ x: 86, y: 450, h: 140, coat: COATS.cream, trim: C.blush, hat: 'horns', left: [60, 410], right: [104, 410], tail: -1 }) +
    cat({ x: 214, y: 450, h: 140, coat: COATS.ginger, trim: C.sky, hat: 'horns', left: [196, 410], right: [240, 410] }),

  // XVI The Tower: lightning strikes the tower, the crown flies off, two cats tumble out.
  () =>
    sky('storm', 460) +
    cloud(80, 70, 1.6, '#cfc9dc') +
    cloud(220, 80, 1.4, '#cfc9dc') +
    inked('M20 460 V400 Q150 360 280 400 V460 Z', C.stoneDeep) +
    inked('M110 400 V150 H190 V400 Z', C.stone) +
    [180, 250, 320].map((y) => inked(rrect(140, y, 20, 26, 10), C.butter)).join('') +
    flames(122, 220, 1) +
    flames(178, 280, 1) +
    flames(126, 340, 0.8) +
    bolt(200, 40, 1.1) +
    `<g transform="rotate(-25 150 120)">${inked('M128 132 L132 108 L142 120 L150 102 L158 120 L168 108 L172 132 Z', C.butter)}</g>` +
    `<g transform="rotate(-150 70 240)">${cat({ x: 70, y: 316, h: 140, coat: COATS.ginger, robe: C.sky, trim: C.butter, left: [44, 230], right: [96, 230] })}</g>` +
    `<g transform="rotate(150 232 300)">${cat({ x: 232, y: 376, h: 140, coat: COATS.blue, robe: C.rose, trim: C.butter, hat: 'crown', left: [206, 290], right: [258, 290] })}</g>` +
    [60, 100, 240, 260].map((x, i) => sparkle(x, 140 + i * 40, 6, C.butter)).join(''),

  // XVII The Star: a kneeling cat pours two streams under one great star and seven small.
  () =>
    sky('night', 460) +
    stars(171, 18, 30, 250, C.cream) +
    star(150, 92, 34, C.butter, 8) +
    [
      [56, 70],
      [244, 70],
      [50, 150],
      [250, 150],
      [80, 210],
      [220, 210],
      [150, 186],
    ]
      .map(([x, y]) => star(x, y, 10, C.cream, 8))
      .join('') +
    hills(330, C.sageDeep, 172, 8) +
    tree(244, 340, 0.6, C.sage) +
    `<path d="M236 284 q8 -6 14 0" stroke="${C.ink}" stroke-width="1.4" fill="none"/>` +
    water(370, C.skyDeep) +
    cat({ x: 140, y: 400, h: 220, coat: COATS.cream, robe: C.sky, trim: C.cream, pose: 'kneel', left: [96, 330], right: [196, 340], eyes: 'closed' }) +
    emblem('cups', 96, 324, 0.75, -40) +
    emblem('cups', 200, 334, 0.75, 40) +
    `<path d="M84 334 Q74 360 70 400" stroke="${C.cream}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M212 344 Q226 370 230 384" stroke="${C.cream}" stroke-width="4" fill="none" stroke-linecap="round"/>`,

  // XVIII The Moon: a sleepy moon over two towers; a dog and a wolf howl; a crayfish climbs from the pond.
  () =>
    sky('night', 460) +
    stars(181, 20, 30, 200, C.cream) +
    circle(150, 110, 56, C.butter) +
    `<path d="M120 104 q8 8 16 0 M164 104 q8 8 16 0 M142 132 q4 5 8 0 q4 5 8 0" stroke="${C.ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    circle(124, 124, 6, C.blush) +
    circle(176, 124, 6, C.blush) +
    rays(150, 110, 62, 80, 24, C.butter) +
    [70, 110, 150, 190, 230].map((x, i) => `<path d="M${x} ${200 + (i % 2) * 14} q3 8 0 12" stroke="${C.butter}" stroke-width="3" stroke-linecap="round"/>`).join('') +
    mountains(310, 182, C.lilacDeep, 70, false) +
    tower(46, 330, 34, 120, C.stone, C.lilacDeep) +
    tower(254, 330, 34, 120, C.stone, C.lilacDeep) +
    ground(320, C.sageDeep) +
    `<path d="M150 320 Q120 360 150 400 Q170 420 150 440" stroke="${C.stone}" stroke-width="12" fill="none"/>` +
    beast('dog', 82, 370, 1.4, C.ginger, 1, true) +
    beast('wolf', 220, 370, 1.4, C.stone, -1, true) +
    water(400, C.skyDeep) +
    crayfish(150, 438, 1.3),

  // XIX The Sun: a beaming sun over a kitten on a white pony; sunflowers lean over a garden wall.
  () =>
    sky('warm', 460) +
    rays(150, 112, 58, 96, 24, C.butter) +
    sun(150, 112, 52) +
    wall(300) +
    [40, 80, 220, 260].map((x, i) => sunflower(x, 304, 70 + (i % 2) * 18)).join('') +
    ground(334, C.sage) +
    flowers(191, 12, 400, 456, [C.butter, C.rose]) +
    beast('horse', 140, 450, 1.55, C.white, 1) +
    cat({ x: 136, y: 394, h: 140, coat: COATS.ginger, trim: C.butter, pose: 'sit', hat: 'flowers', left: [70, 300], right: [176, 330] }) +
    flag(70, 200, 150, C.rose, ''),

  // XX Judgement: an angel cat sounds a trumpet with a flag; cats rise from boxes on the water.
  () =>
    sky('dawn', 460) +
    mountains(330, 201, C.lilac, 100) +
    cloud(150, 186, 2.4) +
    cloud(80, 172, 1.4) +
    cloud(220, 172, 1.4) +
    cat({ x: 150, y: 196, h: 170, coat: COATS.white, robe: C.blush, trim: C.butter, wings: C.cream, hat: 'halo', left: [192, 110], right: [204, 124] }) +
    inked('M186 114 L246 74 L256 86 L194 124 Z', C.butter) +
    inked('M244 70 Q262 72 262 92 Z', C.butter) +
    flag(222, 82, 2, C.cream, '') +
    `<path d="M232 92 h14 M239 85 v14" stroke="${C.rose}" stroke-width="3"/>` +
    water(340, C.skyDeep) +
    [
      [76, 400, COATS.calico],
      [150, 420, COATS.grey],
      [224, 400, COATS.tuxedo],
    ]
      .map(([x, base, coat]) => cat({ x: x as number, y: (base as number) - 8, h: 110, coat: coat as (typeof COATS)['grey'], trim: C.sky, left: [(x as number) - 26, (base as number) - 86], right: [(x as number) + 26, (base as number) - 86] }) + cardboardBox(x as number, (base as number) + 20, 58, 44))
      .join(''),

  // XXI The World: a dancing cat with a scarf inside an oval wreath; the four emblems in the corners.
  () =>
    sky('dusk', 460) +
    stars(211, 20, 30, 440, C.cream) +
    inked('M150 76 C230 76 236 404 150 404 C64 404 70 76 150 76 Z', 'none') +
    Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return ellipse(150 + Math.cos(a) * 82, 240 + Math.sin(a) * 166, 10, 5, i % 2 ? C.sage : C.sageDeep, (a * 180) / Math.PI + 90);
    }).join('') +
    `<path d="M136 74 Q150 66 164 74 M136 406 Q150 414 164 406" stroke="${C.rose}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
    cat({ x: 150, y: 370, h: 230, coat: COATS.calico, trim: C.lilac, stride: 10, hat: 'none', left: [100, 190], right: [204, 262], eyes: 'closed' }) +
    band('M110 190 Q150 300 200 268 Q180 320 120 330', C.lilac, 6) +
    staff(96, 170, 104, 212, C.butterDeep, 4) +
    staff(200, 244, 208, 282, C.butterDeep, 4) +
    circle(64, 72, 26, C.cream) +
    circle(236, 72, 26, C.cream) +
    circle(64, 410, 26, C.cream) +
    circle(236, 410, 26, C.cream) +
    emblem('wands', 64, 72, 0.6) +
    emblem('cups', 236, 72, 0.8) +
    emblem('swords', 64, 410, 0.55) +
    emblem('pentacles', 236, 410, 0.8),
];

export function majors(): Record<string, string> {
  const out: Record<string, string> = {};
  MAJORS.forEach((body, num) => {
    out[`major-${num}`] = card({ label: ROMAN[num], body: body() });
  });
  return out;
}
