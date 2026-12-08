// The 22 Major Arcana as Silver Age comic panels. Each card keeps the
// traditional symbols of its trump, drawn with original heroes.
import { emblem, type Suit } from './emblems.ts';
import {
  bolt,
  burst,
  C,
  card,
  city,
  cloud,
  crayfish,
  dog,
  ground,
  halftone,
  HAIR,
  hero,
  horse,
  ink,
  lion,
  mesas,
  moon,
  n,
  pillar,
  rain,
  rng,
  saddle,
  sea,
  SKIN,
  sky,
  speedLines,
  sphinx,
  star5,
  stars,
  sun,
  throne,
  tower,
} from './lib.ts';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const SUITS: Suit[] = ['wands', 'cups', 'swords', 'pentacles'];

/* ---------- Props ---------- */

function infinity(x: number, y: number, s: number, col: string = C.yellow): string {
  const d = `M${n(x)} ${n(y)} C${n(x - 6 * s)} ${n(y - 9 * s)} ${n(x - 20 * s)} ${n(y - 9 * s)} ${n(x - 20 * s)} ${n(y)} C${n(x - 20 * s)} ${n(y + 9 * s)} ${n(x - 6 * s)} ${n(y + 9 * s)} ${n(x)} ${n(y)} C${n(x + 6 * s)} ${n(y - 9 * s)} ${n(x + 20 * s)} ${n(y - 9 * s)} ${n(x + 20 * s)} ${n(y)} C${n(x + 20 * s)} ${n(y + 9 * s)} ${n(x + 6 * s)} ${n(y + 9 * s)} ${n(x)} ${n(y)} Z`;
  return `<path d="${d}" fill="none" stroke="${C.black}" stroke-width="${n(3 * s + 4)}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${n(3 * s)}"/>`;
}

function staff(x0: number, y0: number, x1: number, y1: number, col: string = C.brown, w = 5): string {
  const d = `M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)}`;
  return `<path d="${d}" stroke="${C.black}" stroke-width="${n(w + 4)}" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
}

function rose(x: number, y: number, r: number, fill: string = C.white): string {
  let petals = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    petals += `<circle cx="${n(x + Math.cos(a) * r * 0.6)}" cy="${n(y + Math.sin(a) * r * 0.6)}" r="${n(r * 0.55)}" fill="${fill}" ${ink(1.3)}/>`;
  }
  return `${petals}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.35)}" fill="${C.yellow}" ${ink(1.2)}/>`;
}

function flag(x: number, y: number, w: number, h: number, fill: string, dir = 1): string {
  return `<path d="M${n(x)} ${n(y)} Q${n(x + dir * w * 0.5)} ${n(y - 8)} ${n(x + dir * w)} ${n(y + 4)} L${n(x + dir * w * 0.9)} ${n(y + h * 0.5 + 2)} L${n(x + dir * w)} ${n(y + h + 4)} Q${n(x + dir * w * 0.5)} ${n(y + h - 6)} ${n(x)} ${n(y + h)} Z" fill="${fill}" ${ink()}/>`;
}

function tree(x: number, base: number, h: number, leaf: string, fruit?: string, seed = 1): string {
  const r = rng(seed);
  let fruits = '';
  if (fruit) for (let i = 0; i < 6; i++) fruits += `<circle cx="${n(x - h * 0.22 + r() * h * 0.44)}" cy="${n(base - h * 0.62 - r() * h * 0.28)}" r="4" fill="${fruit}" ${ink(1.2)}/>`;
  return `<rect x="${n(x - 6)}" y="${n(base - h * 0.5)}" width="12" height="${n(h * 0.5)}" fill="${C.brown}" ${ink()}/>${cloud(x, base - h * 0.72, h / 110, leaf)}${fruits}`;
}

function mountains(base: number, fill: string = C.purplePale, snow = true): string {
  const peaks: [number, number][] = [
    [10, base],
    [70, base - 70],
    [120, base - 30],
    [180, base - 96],
    [250, base - 40],
    [300, base - 60],
    [300, base],
  ];
  const caps = snow ? `<path d="M164 ${n(base - 72)} L180 ${n(base - 96)} L196 ${n(base - 72)} L186 ${n(base - 78)} L180 ${n(base - 70)} L172 ${n(base - 78)} Z" fill="${C.white}" ${ink(1.4)}/>` : '';
  return `<path d="M${peaks.map(([a, b]) => `${a} ${n(b)}`).join(' L')} Z" fill="${fill}" ${ink()}/>${caps}`;
}

function cup(x: number, y: number, s: number, fill: string = C.gold): string {
  return `<path d="M${n(x - 10 * s)} ${n(y - 12 * s)} H${n(x + 10 * s)} Q${n(x + 10 * s)} ${n(y + 4 * s)} ${n(x)} ${n(y + 5 * s)} Q${n(x - 10 * s)} ${n(y + 4 * s)} ${n(x - 10 * s)} ${n(y - 12 * s)} Z" fill="${fill}" ${ink(1.8)}/><path d="M${n(x)} ${n(y + 5 * s)} V${n(y + 12 * s)} M${n(x - 6 * s)} ${n(y + 12 * s)} H${n(x + 6 * s)}" ${ink(2)}/>`;
}

function stream(d: string, w = 6): string {
  return `<path d="${d}" fill="none" stroke="${C.black}" stroke-width="${n(w + 4)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.skyPale}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
}

function star8(x: number, y: number, r: number, fill: string, w = 2): string {
  return burst(x, y, r, r * 0.42, 8, fill, w, 0, 1);
}

function corners(scale = 0.8): string {
  const spots: [number, number][] = [
    [52, 74],
    [248, 74],
    [52, 412],
    [248, 412],
  ];
  return spots.map(([x, y], i) => cloud(x, y + 4, 0.62) + emblem(SUITS[i], x, y, scale)).join('');
}

function water(top: number, x0 = 20, x1 = 280, bottom = 460): string {
  let crest = '';
  for (let y = top + 14; y < bottom; y += 16) crest += `<path d="M${x0 + 6} ${y} q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="${C.white}" stroke-width="2" opacity="0.7"/>`;
  return `<rect x="${x0}" y="${n(top)}" width="${x1 - x0}" height="${n(bottom - top)}" fill="${C.sky}" ${ink()}/><g clip-path="url(#pic)">${crest}</g>`;
}

/* ---------- Cards ---------- */

const MAJORS: (() => string)[] = [
  // 0 The Fool: stepping off a rooftop toward the open sky, a small dog at the heels.
  () =>
    sky('day') +
    cloud(70, 80, 0.9) +
    sun(226, 92, 34) +
    city(460, 4, 80) +
    `<path d="M20 372 H206 L212 460 H20 Z" fill="#5b4a7a" ${ink()}/><rect x="20" y="364" width="192" height="12" fill="${C.grey}" ${ink()}/>` +
    staff(178, 120, 112, 232) +
    `<circle cx="184" cy="114" r="16" fill="${C.red}" ${ink()}/><circle cx="184" cy="114" r="16" fill="${halftone(C.white, 5, 1.2)}"/>` +
    hero({ x: 150, y: 366, h: 250, suit: C.yellow, accent: C.red, cape: C.green, skin: SKIN[1], hair: HAIR[2], mark: 'circle', markColor: C.red, head: 'cap', headColor: C.green, left: [92, 210], right: [118, 226], stride: 12, smile: true }) +
    rose(88, 204, 9) +
    dog(66, 366, 1.1, C.white, 1),

  // I The Magician: one hand raised, one pointing down, the four emblems on the table.
  () =>
    sky('dawn') +
    speedLines(150, 160, 60, 36, C.white, 0.5) +
    hero({ x: 150, y: 420, h: 300, suit: C.red, accent: C.white, cape: C.redDeep, skin: SKIN[2], hair: HAIR[3], mark: 'star', markColor: C.yellow, left: [96, 286], right: [208, 120], mask: true }) +
    emblem('wands', 214, 104, 0.8, 15) +
    infinity(150, 70, 1.1) +
    `<rect x="34" y="330" width="232" height="18" fill="${C.brown}" ${ink()}/><rect x="44" y="348" width="212" height="112" fill="${C.tan}" ${ink()}/><rect x="44" y="348" width="212" height="112" fill="${halftone(C.brown, 6, 1.4)}" opacity="0.45"/>` +
    emblem('cups', 72, 314, 0.72) +
    emblem('swords', 130, 308, 0.56, 90) +
    emblem('pentacles', 196, 314, 0.72) +
    emblem('wands', 244, 308, 0.5, 90) +
    rose(66, 392, 10, C.red) +
    rose(234, 392, 10, C.red),

  // II The High Priestess: between the dark and light pillars, a scroll and a crescent.
  () =>
    sky('night') +
    stars(22, 30, 40, 220) +
    `<rect x="70" y="90" width="160" height="300" fill="${C.purple}" ${ink()}/><rect x="70" y="90" width="160" height="300" fill="${halftone(C.purplePale, 9, 2.2)}" opacity="0.6"/>` +
    pillar(52, 440, 330, 38, C.black, 'B', C.cream) +
    pillar(248, 440, 330, 38, C.cream, 'J', C.black) +
    ground(430, C.navy, C.sky) +
    hero({ x: 150, y: 440, h: 280, pose: 'sit', suit: C.blue, accent: C.white, dress: 'gown', dressColor: C.sky, head: 'veil', headColor: C.white, skin: SKIN[0], hair: HAIR[0], mark: 'moon', markColor: C.white, left: [124, 318], right: [176, 318], smile: false }) +
    `<rect x="114" y="306" width="72" height="20" rx="9" fill="${C.cream}" ${ink()}/><path d="M124 316 H176" ${ink(1)}/>` +
    moon(150, 208, 14) +
    moon(150, 428, 22),

  // III The Empress: crowned with stars, sceptre in hand, among ripe wheat.
  () =>
    sky('day') +
    cloud(60, 70, 0.8) +
    tree(46, 330, 110, C.green) +
    tree(256, 330, 120, C.green, C.red, 3) +
    ground(330, C.greenPale, C.green) +
    `<rect x="90" y="200" width="120" height="180" rx="22" fill="${C.red}" ${ink()}/><rect x="90" y="200" width="120" height="180" rx="22" fill="${halftone(C.redDeep, 6, 1.6)}" opacity="0.5"/>` +
    hero({ x: 150, y: 430, h: 290, pose: 'sit', suit: C.green, accent: C.gold, dress: 'gown', dressColor: C.white, head: 'stars', headColor: C.yellow, skin: SKIN[1], hair: HAIR[5], long: true, mark: 'heart', markColor: C.red, left: [102, 330], right: [200, 230] }) +
    staff(204, 236, 214, 160, C.gold, 4) +
    `<circle cx="214" cy="154" r="9" fill="${C.yellow}" ${ink()}/>` +
    `<path d="M60 360 Q86 352 88 380 Q86 404 60 420 Q34 404 32 380 Q34 352 60 360 Z" fill="${C.gold}" ${ink()}/><circle cx="60" cy="378" r="8" fill="none" ${ink(2.4)}/><path d="M60 386 V402 M53 395 H67" ${ink(2.4)}/>` +
    Array.from({ length: 7 }, (_, i) => {
      const x = 110 + i * 26;
      return `<path d="M${x} 460 V420" ${ink(2)}/><ellipse cx="${x}" cy="414" rx="5" ry="11" fill="${C.yellow}" ${ink(1.4)}/>`;
    }).join(''),

  // IV The Emperor: a ram-headed throne, orb and sceptre, the bare mountains behind.
  () =>
    sky('sunset', 330) +
    mesas(330, 9) +
    ground(330, C.tan, C.brown) +
    throne(150, 450, 300, C.steel, C.red) +
    [-1, 1].map((d) => `<circle cx="${150 + d * 78}" cy="${170}" r="18" fill="${C.cream}" ${ink()}/><path d="M${150 + d * 78} 170 m${-d * 10} 0 a10 10 0 1 0 ${d * 10} -10" fill="none" ${ink(2)}/>`).join('') +
    hero({ x: 150, y: 450, h: 290, pose: 'sit', suit: C.red, accent: C.steel, cape: C.redDeep, head: 'crown', headColor: C.yellow, beard: true, skin: SKIN[1], hair: HAIR[4], mark: 'triangle', markColor: C.yellow, left: [92, 300], right: [210, 256], smile: false }) +
    `<circle cx="92" cy="288" r="14" fill="${C.gold}" ${ink()}/><path d="M92 274 V264 M86 268 H98" ${ink(2.4)}/>` +
    staff(210, 262, 216, 176, C.gold, 5) +
    `<circle cx="216" cy="168" r="10" fill="none" stroke="${C.black}" stroke-width="7"/><circle cx="216" cy="168" r="10" fill="none" stroke="${C.gold}" stroke-width="3.6"/>`,

  // V The Hierophant: triple crown, the triple cross, crossed keys and two acolytes.
  () =>
    `<rect x="20" y="20" width="260" height="440" fill="${C.steel}"/><rect x="20" y="20" width="260" height="440" fill="${halftone(C.grey, 8, 2)}"/>` +
    pillar(46, 440, 360, 30, C.grey) +
    pillar(254, 440, 360, 30, C.grey) +
    ground(420, '#7a7f95', C.black) +
    hero({ x: 150, y: 420, h: 280, pose: 'sit', suit: C.red, accent: C.white, dress: 'gown', dressColor: C.red, cape: C.redDeep, head: 'triple', headColor: C.yellow, beard: true, skin: SKIN[0], hair: HAIR[4], mark: 'star', markColor: C.yellow, left: [96, 264], right: [204, 214], smile: false }) +
    staff(96, 330, 96, 130, C.gold, 5) +
    `<path d="M80 140 H112 M84 156 H108 M88 172 H104" stroke="${C.black}" stroke-width="8" stroke-linecap="round"/><path d="M80 140 H112 M84 156 H108 M88 172 H104" stroke="${C.gold}" stroke-width="4" stroke-linecap="round"/>` +
    [-1, 1]
      .map((d) => `<g transform="rotate(${d * 35} 150 410)"><path d="M150 380 V440 M150 432 h${d * 8} M150 424 h${d * 8}" stroke="${C.black}" stroke-width="7" stroke-linecap="round"/><path d="M150 380 V440 M150 432 h${d * 8} M150 424 h${d * 8}" stroke="${C.gold}" stroke-width="3.4" stroke-linecap="round"/><circle cx="150" cy="376" r="8" fill="none" stroke="${C.black}" stroke-width="6"/><circle cx="150" cy="376" r="8" fill="none" stroke="${C.gold}" stroke-width="3"/></g>`)
      .join('') +
    hero({ x: 62, y: 470, h: 150, pose: 'kneel', suit: C.blue, accent: C.white, dress: 'gown', dressColor: C.sky, skin: SKIN[2], hair: HAIR[0], left: [44, 384], right: [84, 380] }) +
    hero({ x: 238, y: 470, h: 150, pose: 'kneel', suit: C.green, accent: C.white, dress: 'gown', dressColor: C.greenPale, skin: SKIN[1], hair: HAIR[1], left: [218, 380], right: [258, 384] }),

  // VI The Lovers: two heroes beneath a winged figure and the sun, a tree behind each.
  () =>
    sky('day') +
    sun(150, 58, 30, true) +
    mountains(370) +
    tree(46, 380, 130, C.orange, undefined, 6) +
    tree(254, 380, 130, C.green, C.red, 7) +
    ground(370, C.greenPale, C.green) +
    hero({ x: 150, y: 220, h: 150, suit: C.purple, accent: C.yellow, wings: C.red, head: 'halo', headColor: C.yellow, skin: SKIN[0], hair: HAIR[2], left: [96, 182], right: [204, 182], long: true }) +
    cloud(150, 214, 1.15) +
    hero({ x: 92, y: 450, h: 230, suit: C.blue, accent: C.yellow, skin: SKIN[2], hair: HAIR[3], mark: 'bolt', markColor: C.yellow, right: [128, 330], cape: C.red }) +
    hero({ x: 208, y: 450, h: 222, suit: C.red, accent: C.yellow, skin: SKIN[0], hair: HAIR[5], long: true, dress: 'skirt', dressColor: C.yellow, mark: 'heart', markColor: C.yellow, left: [172, 330], cape: C.blue }),

  // VII The Chariot: a hero under a starry canopy drawn by a dark and a light sphinx.
  () =>
    sky('day', 300) +
    city(300, 12, 70) +
    ground(300, C.grey, C.black) +
    `<path d="M62 80 H238 L226 110 H74 Z" fill="${C.navy}" ${ink()}/>` +
    stars(7, 8, 86, 106, C.yellow) +
    `<path d="M76 110 V250 M224 110 V250" ${ink(5)}/>` +
    hero({ x: 150, y: 340, h: 240, suit: C.sky, accent: C.yellow, head: 'helmet', headColor: C.steel, mark: 'star', markColor: C.yellow, skin: SKIN[3], hair: HAIR[0], left: [104, 222], right: [196, 166], mask: true, smile: false }) +
    emblem('wands', 200, 134, 0.95, 10) +
    `<rect x="60" y="228" width="180" height="86" fill="${C.red}" ${ink()}/><rect x="60" y="228" width="180" height="86" fill="${halftone(C.redDeep, 6, 1.5)}" opacity="0.6"/>${star5(150, 270, 22, C.yellow, 2)}` +
    `<circle cx="64" cy="318" r="24" fill="${C.steel}" ${ink()}/><circle cx="64" cy="318" r="8" fill="${C.grey}" ${ink(1.6)}/><circle cx="236" cy="318" r="24" fill="${C.steel}" ${ink()}/><circle cx="236" cy="318" r="8" fill="${C.grey}" ${ink(1.6)}/>` +
    sphinx(86, 452, 1.7, '#4a4560', C.grey, -1) +
    sphinx(214, 452, 1.7, C.white, C.sky, 1),

  // VIII Strength: a calm hand on the lion's mane, the infinity sign overhead.
  () =>
    sky('day') +
    mountains(340, C.purplePale) +
    ground(340, C.greenPale, C.green) +
    infinity(102, 116, 1) +
    hero({ x: 102, y: 450, h: 270, suit: C.white, accent: C.yellow, dress: 'gown', dressColor: C.white, head: 'laurel', headColor: C.green, skin: SKIN[0], hair: HAIR[2], long: true, mark: 'heart', markColor: C.red, left: [70, 300], right: [150, 372] }) +
    lion(204, 452, 1.45, -1),

  // IX The Hermit: lantern raised on a snowy peak, staff in hand.
  () =>
    sky('night') +
    stars(91, 24, 30, 260) +
    `<path d="M20 330 L120 190 L200 300 L280 230 V460 H20 Z" fill="${C.steel}" ${ink()}/><path d="M20 330 L120 190 L200 300 L280 230 V460 H20 Z" fill="${halftone(C.sky, 7, 1.6)}" opacity="0.5"/>` +
    staff(98, 450, 92, 220, C.brown, 6) +
    hero({ x: 150, y: 450, h: 290, suit: C.grey, accent: C.navy, dress: 'gown', dressColor: C.grey, cape: C.navy, head: 'hood', headColor: C.navy, beard: true, skin: SKIN[0], hair: HAIR[4], left: [94, 306], right: [214, 168], smile: false, eyesClosed: true }) +
    burst(214, 196, 38, 24, 14, C.yellow, 2) +
    `<path d="M214 168 V178" ${ink(2)}/><rect x="200" y="178" width="28" height="36" rx="4" fill="${C.gold}" ${ink()}/><rect x="205" y="184" width="18" height="24" fill="${C.yellow}" ${ink(1.2)}/>${star8(214, 196, 9, C.white, 1.2)}`,

  // X Wheel of Fortune: the turning wheel with the four emblems in the clouds.
  () => {
    let spokes = '';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      spokes += `<path d="M${n(150 + Math.cos(a) * 26)} ${n(240 + Math.sin(a) * 26)} L${n(150 + Math.cos(a) * 82)} ${n(240 + Math.sin(a) * 82)}" ${ink(3)}/>`;
      const b = a + Math.PI / 8;
      spokes += star5(150 + Math.cos(b) * 96, 240 + Math.sin(b) * 96, 7, C.yellow, 1.2);
    }
    return (
      sky('cosmic') +
      stars(10, 30) +
      speedLines(150, 240, 120, 30, C.white, 0.4) +
      `<circle cx="150" cy="240" r="110" fill="${C.orange}" ${ink(3)}/><circle cx="150" cy="240" r="110" fill="${halftone(C.redDeep, 6, 1.5)}" opacity="0.5"/><circle cx="150" cy="240" r="84" fill="${C.yellow}" ${ink(3)}/>` +
      spokes +
      `<circle cx="150" cy="240" r="26" fill="${C.sky}" ${ink(3)}/>${star5(150, 240, 14, C.white, 1.4)}` +
      `<path d="M42 300 C30 270 56 250 40 220 C26 196 50 180 44 156" fill="none" stroke="${C.black}" stroke-width="10" stroke-linecap="round"/><path d="M42 300 C30 270 56 250 40 220 C26 196 50 180 44 156" fill="none" stroke="${C.green}" stroke-width="6" stroke-linecap="round"/>` +
      sphinx(150, 134, 1.0, C.sky, C.yellow, 1) +
      corners()
    );
  },

  // XI Justice: sword upright, scales level, seated between two pillars.
  () => {
    const scales = `<path d="M74 210 H136 M105 210 V196" ${ink(3)}/><path d="M74 210 L64 248 M74 210 L84 248 M136 210 L126 248 M136 210 L146 248" ${ink(1.4)}/><path d="M60 248 H88 Q74 262 60 248 Z M122 248 H150 Q136 262 122 248 Z" fill="${C.gold}" ${ink(1.8)}/>`;
    return (
      `<rect x="20" y="20" width="260" height="440" fill="${C.purple}"/><rect x="20" y="20" width="260" height="440" fill="${halftone(C.purplePale, 8, 2)}" opacity="0.5"/>` +
      pillar(40, 440, 370, 28, C.grey) +
      pillar(260, 440, 370, 28, C.grey) +
      ground(430, C.grey, C.black) +
      throne(150, 446, 290, C.steel, C.yellow) +
      hero({ x: 150, y: 446, h: 280, pose: 'sit', suit: C.red, accent: C.yellow, dress: 'gown', dressColor: C.red, cape: C.green, head: 'crown', headColor: C.yellow, skin: SKIN[2], hair: HAIR[0], long: true, mark: 'diamond', markColor: C.yellow, left: [104, 196], right: [206, 250], smile: false }) +
      scales +
      emblem('swords', 206, 200, 1.3)
    );
  },

  // XII The Hanged Man: upside down from a living tree, calm, a halo at the head.
  () =>
    sky('dawn') +
    `<path d="M50 460 V70 M250 460 V70" stroke="${C.black}" stroke-width="18"/><path d="M50 460 V70 M250 460 V70" stroke="${C.brown}" stroke-width="12"/><rect x="40" y="62" width="220" height="18" fill="${C.brown}" ${ink()}/>` +
    cloud(50, 72, 0.6, C.green) +
    cloud(250, 72, 0.6, C.green) +
    `<path d="M150 80 V112" ${ink(3)}/>` +
    `<g transform="rotate(180 150 250)">${hero({ x: 150, y: 392, h: 280, suit: C.blue, accent: C.red, skin: SKIN[1], hair: HAIR[1], mark: 'circle', markColor: C.yellow, head: 'halo', headColor: C.yellow, left: [140, 268], right: [160, 268], stride: -4, eyesClosed: true })}</g>` +
    ground(430, C.green, C.black),

  // XIII Death: an armoured rider on a white horse with the rose banner, the sun rising between towers.
  () =>
    sky('dusk', 330) +
    sun(150, 330, 26) +
    tower(118, 332, 24, 70, C.steel) +
    tower(182, 332, 24, 70, C.steel) +
    sea(330, 352) +
    ground(352, '#4a4060', C.black) +
    horse(170, 440, 1.7, C.white, C.grey, -1) +
    saddle(170, 440, 1.7, C.red, -1) +
    hero({ x: 172, y: 374, h: 170, pose: 'sit', suit: C.black, accent: C.grey, head: 'skull', skin: C.cream, left: [132, 254], right: [212, 292], smile: false }) +
    staff(132, 300, 132, 140, C.grey, 4) +
    flag(132, 146, 70, 52, C.black, -1).replace(/fill="#0b0b14"/, `fill="${C.black}"`) +
    rose(102, 172, 12) +
    hero({ x: 58, y: 458, h: 150, pose: 'kneel', suit: C.purple, accent: C.yellow, head: 'crown', headColor: C.yellow, beard: true, skin: SKIN[0], hair: HAIR[4], left: [40, 400], right: [80, 400], eyesClosed: true }),

  // XIV Temperance: an angel pours between two cups, one foot in the water.
  () =>
    sky('dawn') +
    mountains(340, C.skyPale) +
    sun(214, 270, 18) +
    `<path d="M214 340 Q190 380 214 420 Q236 450 210 460" fill="none" stroke="${C.tan}" stroke-width="18"/>` +
    ground(340, C.greenPale, C.green) +
    water(380, 20, 140) +
    hero({ x: 140, y: 440, h: 300, suit: C.white, accent: C.red, wings: C.red, dress: 'gown', dressColor: C.white, head: 'halo', headColor: C.yellow, skin: SKIN[1], hair: HAIR[2], long: true, mark: 'triangle', markColor: C.orange, left: [82, 240], right: [196, 304], eyesClosed: true }) +
    stream('M90 246 C130 250 176 270 190 294', 5) +
    cup(84, 240, 1.3) +
    cup(198, 300, 1.3) +
    rose(244, 410, 8, C.purplePale) +
    rose(262, 428, 7, C.purplePale),

  // XV The Devil: horns, a reversed star, flame wings and two loosely chained figures.
  () =>
    `<rect x="20" y="20" width="260" height="440" fill="${C.black}"/><rect x="20" y="20" width="260" height="440" fill="${halftone(C.redDeep, 7, 2.4)}"/>` +
    star5(150, 62, 22, C.yellow, 2, true) +
    hero({ x: 150, y: 330, h: 230, pose: 'sit', suit: C.redDeep, accent: C.black, wings: C.orange, head: 'horns', headColor: C.cream, skin: '#b8401a', hair: HAIR[3], beard: true, left: [96, 316], right: [208, 120], smile: false, mark: 'triangle', markColor: C.yellow }) +
    `<rect x="98" y="330" width="104" height="54" fill="${C.grey}" ${ink()}/><rect x="98" y="330" width="104" height="54" fill="${halftone(C.black, 5, 1.2)}" opacity="0.4"/><circle cx="150" cy="364" r="7" fill="none" ${ink(3)}/>` +
    staff(96, 316, 86, 388, C.brown, 5) +
    burst(86, 394, 14, 8, 9, C.orange, 1.6, 0.3, 4) +
    hero({ x: 66, y: 450, h: 170, suit: C.sky, accent: C.grey, head: 'horns', headColor: C.cream, skin: SKIN[0], hair: HAIR[2], long: true, dress: 'skirt', dressColor: C.sky, smile: false }) +
    hero({ x: 234, y: 450, h: 170, suit: C.green, accent: C.grey, head: 'horns', headColor: C.cream, skin: SKIN[2], hair: HAIR[0], smile: false }) +
    `<path d="M150 371 Q110 380 70 360 M150 371 Q190 380 234 360" fill="none" stroke="${C.grey}" stroke-width="3" stroke-dasharray="6 3"/>`,

  // XVI The Tower: lightning strikes, the crown falls, flames from the windows, two figures fall.
  () => {
    const r = rng(16);
    let drops = '';
    for (let i = 0; i < 12; i++) drops += `<path d="M${n(30 + r() * 240)} ${n(40 + r() * 300)} q4 8 0 12 q-4 -4 0 -12 Z" fill="${C.yellow}" ${ink(1)}/>`;
    return (
      sky('storm') +
      rain(16, 30) +
      `<path d="M20 460 L60 400 L120 380 L180 380 L240 400 L280 460 Z" fill="#3a2f5c" ${ink()}/>` +
      `<rect x="112" y="150" width="76" height="236" fill="${C.steel}" ${ink()}/><rect x="112" y="150" width="76" height="236" fill="${halftone(C.grey, 6, 1.6)}"/>` +
      [210, 270, 330].map((y) => `<rect x="138" y="${y}" width="24" height="30" rx="12" fill="${C.black}"/>`).join('') +
      burst(150, 226, 24, 12, 10, C.orange, 1.6, 0.4, 2) +
      burst(150, 286, 20, 10, 9, C.orange, 1.6, 0.4, 3) +
      burst(150, 156, 44, 22, 14, C.orange, 2.2, 0.35, 5) +
      burst(150, 156, 26, 14, 12, C.yellow, 1.8, 0.3, 6) +
      bolt(198, 22, 1.25, C.yellow) +
      `<g transform="rotate(-24 206 120)"><path d="M186 132 L186 104 L196 116 L206 98 L216 116 L226 104 L226 132 Z" fill="${C.yellow}" ${ink()}/></g>` +
      drops +
      `<g transform="rotate(150 74 260)">${hero({ x: 74, y: 330, h: 150, suit: C.blue, accent: C.red, skin: SKIN[0], hair: HAIR[1], head: 'crown', headColor: C.yellow, left: [44, 250], right: [106, 250], smile: false })}</g>` +
      `<g transform="rotate(-140 226 300)">${hero({ x: 226, y: 370, h: 150, suit: C.green, accent: C.yellow, skin: SKIN[2], hair: HAIR[3], left: [196, 290], right: [256, 290], smile: false })}</g>`
    );
  },

  // XVII The Star: one great star and seven small, water poured on land and pool.
  () => {
    const small: [number, number][] = [
      [56, 80],
      [246, 80],
      [40, 160],
      [262, 160],
      [70, 230],
      [232, 230],
      [150, 236],
    ];
    return (
      sky('night', 330) +
      stars(17, 20, 30, 300, C.white) +
      star8(150, 128, 70, C.yellow, 2.4) +
      star8(150, 128, 30, C.white, 1.6) +
      small.map(([x, y]) => star8(x, y, 14, C.white, 1.4)).join('') +
      mountains(340, C.navy, false) +
      ground(340, C.green, C.black) +
      water(380, 140, 280) +
      tree(48, 380, 90, C.greenPale) +
      `<path d="M40 316 q8 -10 16 0 q-8 4 -16 0 Z" fill="${C.red}" ${ink(1.2)}/>` +
      hero({ x: 120, y: 450, h: 230, pose: 'kneel', suit: C.sky, accent: C.yellow, skin: SKIN[1], hair: HAIR[2], long: true, mark: 'star', markColor: C.yellow, left: [70, 380], right: [178, 384] }) +
      stream('M66 386 C60 404 54 420 52 440', 4) +
      stream('M184 390 C200 404 206 420 210 440', 4) +
      `<path d="M58 372 h22 l-4 20 h-14 Z" fill="${C.red}" ${ink(1.8)}/><path d="M172 376 h22 l-4 20 h-14 Z" fill="${C.red}" ${ink(1.8)}/>`
    );
  },

  // XVIII The Moon: the moon between two towers, a dog and a wolf, a crayfish from the pool.
  () =>
    sky('night', 330) +
    stars(18, 16, 30, 200, C.white) +
    burst(150, 112, 74, 56, 24, C.yellow, 2, 0.1, 9) +
    `<circle cx="150" cy="112" r="52" fill="${C.cream}" ${ink(2.6)}/>` +
    moon(150, 112, 46, true) +
    tower(46, 340, 40, 150, C.steel) +
    tower(254, 340, 40, 150, C.steel) +
    ground(330, C.green, C.black) +
    `<path d="M150 330 Q120 360 150 380 Q180 400 150 430" fill="none" stroke="${C.tan}" stroke-width="16"/>` +
    dog(80, 396, 1.25, C.tan, 1, true) +
    dog(220, 396, 1.25, C.grey, -1, true) +
    water(410) +
    crayfish(150, 428, 1.7),

  // XIX The Sun: a child rides a white horse beneath the sun, sunflowers over the wall.
  () => {
    let flowers = '';
    for (let i = 0; i < 5; i++) {
      const x = 44 + i * 53;
      flowers += `<path d="M${x} 330 V280" ${ink(3)}/>${burst(x, 272, 18, 11, 12, C.yellow, 1.6, 0, 1)}<circle cx="${x}" cy="272" r="8" fill="${C.brown}" ${ink(1.4)}/>`;
    }
    let bricks = '';
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) bricks += `<rect x="${n(14 + i * 32 + (row % 2) * 16)}" y="${320 + row * 16}" width="32" height="16" fill="${C.orange}" ${ink(1.4)}/>`;
    return (
      sky('day', 400) +
      sun(150, 120, 64, true) +
      flowers +
      bricks +
      ground(368, C.greenPale, C.green) +
      horse(150, 450, 1.45, C.white, C.yellow, 1) +
      saddle(150, 450, 1.45, C.red, 1) +
      hero({ x: 146, y: 392, h: 140, pose: 'sit', suit: C.yellow, accent: C.red, head: 'laurel', headColor: C.green, skin: SKIN[0], hair: HAIR[2], left: [104, 300], right: [186, 296] }) +
      staff(104, 340, 104, 236, C.brown, 4) +
      flag(104, 240, 80, 48, C.red, -1)
    );
  },

  // XX Judgement: a winged herald sounds the trumpet; figures rise to answer.
  () =>
    sky('dawn') +
    mountains(360, C.skyPale) +
    hero({ x: 150, y: 210, h: 170, suit: C.sky, accent: C.yellow, wings: C.red, head: 'halo', headColor: C.yellow, skin: SKIN[2], hair: HAIR[2], long: true, left: [120, 164], right: [182, 158] }) +
    cloud(150, 206, 1.25) +
    `<path d="M140 150 L232 104 L244 120 Z" fill="${C.gold}" ${ink()}/><path d="M232 104 l14 -10 l10 32 l-14 -6 Z" fill="${C.gold}" ${ink()}/>` +
    `<rect x="176" y="126" width="40" height="28" fill="${C.white}" ${ink(1.8)}/><path d="M196 126 V154 M176 140 H216" stroke="${C.red}" stroke-width="6"/><rect x="176" y="126" width="40" height="28" fill="none" ${ink(1.8)}/>` +
    sea(360) +
    [70, 150, 230]
      .map((x, i) => `<rect x="${x - 34}" y="410" width="68" height="40" fill="${C.grey}" ${ink()}/>` + hero({ x, y: 420, h: 150, suit: [C.cream, C.pink, C.tan][i], accent: C.grey, skin: SKIN[i + 1], hair: HAIR[i + 1], long: i === 1, left: [x - 34, 320], right: [x + 34, 320] }) + `<rect x="${x - 34}" y="410" width="68" height="40" fill="${C.grey}" ${ink()}/><rect x="${x - 34}" y="410" width="68" height="40" fill="${halftone(C.black, 5, 1.1)}" opacity="0.3"/>`)
      .join(''),

  // XXI The World: a dancer within the laurel wreath, a wand in each hand, the four emblems at the corners.
  () => {
    let leaves = '';
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const x = 150 + Math.cos(a) * 86;
      const y = 240 + Math.sin(a) * 140;
      leaves += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="7" ry="13" transform="rotate(${n((a * 180) / Math.PI)} ${n(x)} ${n(y)})" fill="${i % 2 ? C.green : C.greenPale}" ${ink(1.2)}/>`;
    }
    return (
      sky('cosmic') +
      stars(21, 30) +
      `<ellipse cx="150" cy="240" rx="86" ry="140" fill="none" stroke="${C.black}" stroke-width="18"/>` +
      leaves +
      `<path d="M140 92 q10 10 20 0 M140 388 q10 -10 20 0" fill="none" stroke="${C.black}" stroke-width="9"/><path d="M140 92 q10 10 20 0 M140 388 q10 -10 20 0" fill="none" stroke="${C.red}" stroke-width="5"/>` +
      hero({ x: 150, y: 352, h: 220, pose: 'fly', suit: C.purple, accent: C.yellow, skin: SKIN[2], hair: HAIR[0], long: true, mark: 'star', markColor: C.yellow, left: [104, 230], right: [196, 182], stride: 10 }) +
      `<path d="M126 174 L170 236 Q190 262 176 300" fill="none" stroke="${C.black}" stroke-width="13" stroke-linecap="round"/><path d="M126 174 L170 236 Q190 262 176 300" fill="none" stroke="${C.pink}" stroke-width="8" stroke-linecap="round"/>` +
      emblem('wands', 104, 218, 0.62, -10) +
      emblem('wands', 196, 170, 0.62, 10) +
      corners(0.72)
    );
  },
];

export const MAJOR_COUNT = MAJORS.length;

export function majors(): Record<string, string> {
  const out: Record<string, string> = {};
  MAJORS.forEach((draw, i) => {
    out[`major-${i}`] = card({ label: ROMAN[i], body: draw() });
  });
  return out;
}
