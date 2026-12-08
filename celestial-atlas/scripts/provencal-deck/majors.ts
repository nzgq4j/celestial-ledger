// The 22 Major Arcana as scenes from Provence, keeping each card's
// traditional symbols: the Fool's dog and cliff, the Priestess's two
// pillars (here cypresses), the Wheel as a windmill, the Tower as a
// bell tower, the Star's water, the Moon's dogs and crayfish, and so on.
import { emblem } from './emblems.ts';
import { chair, crayfish, dog, figure, horse, lion, saddle, throne, starPts } from './figures.ts';
import {
  alpilles,
  arch,
  belltower,
  C,
  card,
  cicada,
  cloud,
  column,
  cypress,
  def,
  fountain,
  grass,
  hills,
  lavenderField,
  lavenderSprig,
  mas,
  moon,
  n,
  oliveBranch,
  oliveTree,
  path,
  pts,
  rays,
  sea,
  sky,
  star,
  stars,
  sun,
  sunflower,
  sunflowerField,
  village,
  water,
  wheatField,
  wind,
  windmill,
  SKIN,
  HAIR,
} from './lib.ts';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/* ---------- Props ---------- */

const staff = (x0: number, y0: number, x1: number, y1: number, color = '#8a6a48', w = 3.5) =>
  `<path d="M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;

const lemniscate = (x: number, y: number, s: number) =>
  `<path d="M${n(x)} ${n(y)} c${n(-6 * s)} ${n(-8 * s)} ${n(-16 * s)} ${n(-8 * s)} ${n(-16 * s)} 0 s${n(10 * s)} ${n(8 * s)} ${n(16 * s)} 0 s${n(16 * s)} ${n(-8 * s)} ${n(16 * s)} 0 s${n(-10 * s)} ${n(-8 * s)} ${n(-16 * s)} 0 Z" fill="none" stroke="${C.ochreDeep}" stroke-width="${n(2 * s)}"/>`;

function lantern(x: number, y: number, s: number): string {
  return `<g><path d="M${n(x)} ${n(y - 18 * s)} v${n(-6 * s)}" stroke="#3a2e28" stroke-width="${n(1.4 * s)}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(26 * s)}" fill="${C.sunPale}" opacity="0.35"/><polygon points="${pts([
    [x - 8 * s, y - 16 * s],
    [x + 8 * s, y - 16 * s],
    [x + 10 * s, y + 10 * s],
    [x - 10 * s, y + 10 * s],
  ])}" fill="${C.sunPale}" stroke="#3a2e28" stroke-width="${n(1.4 * s)}"/>${`<polygon points="${pts(starPts(x, y - 3 * s, 6 * s, 6))}" fill="${C.sun}"/>`}<rect x="${n(x - 11 * s)}" y="${n(y + 10 * s)}" width="${n(22 * s)}" height="${n(4 * s)}" fill="#3a2e28"/></g>`;
}

function scales(x: number, y: number, s: number): string {
  const pan = (px: number) =>
    `<path d="M${n(px)} ${n(y)} l${n(-10 * s)} ${n(24 * s)} M${n(px)} ${n(y)} l${n(10 * s)} ${n(24 * s)}" stroke="${C.ochreDeep}" stroke-width="${n(0.8 * s)}"/><path d="M${n(px - 13 * s)} ${n(y + 24 * s)} q${n(13 * s)} ${n(10 * s)} ${n(26 * s)} 0 Z" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="${n(0.8 * s)}"/>`;
  return `<g><path d="M${n(x)} ${n(y - 8 * s)} V${n(y + 30 * s)}" stroke="${C.ochreDeep}" stroke-width="${n(2 * s)}"/><path d="M${n(x - 26 * s)} ${n(y)} H${n(x + 26 * s)}" stroke="${C.ochreDeep}" stroke-width="${n(2.4 * s)}" stroke-linecap="round"/>${pan(x - 26 * s)}${pan(x + 26 * s)}<circle cx="${n(x)}" cy="${n(y - 9 * s)}" r="${n(3 * s)}" fill="${C.sun}"/></g>`;
}

function scythe(x0: number, y0: number, x1: number, y1: number): string {
  return `${staff(x0, y0, x1, y1, '#7a6248', 3.5)}<path d="M${n(x1)} ${n(y1)} q${n(-30)} ${n(-14)} ${n(-62)} ${n(10)} q${n(30)} ${n(-6)} ${n(58)} ${n(2)} Z" fill="#c9ccd8" stroke="#6a6e84" stroke-width="1"/>`;
}

function stream(x0: number, y0: number, x1: number, y1: number, bend: number): string {
  return `<path d="M${n(x0)} ${n(y0)} Q${n((x0 + x1) / 2 + bend)} ${n(Math.min(y0, y1) - Math.abs(bend))} ${n(x1)} ${n(y1)}" stroke="${C.seaPale}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${n(x0)} ${n(y0)} Q${n((x0 + x1) / 2 + bend)} ${n(Math.min(y0, y1) - Math.abs(bend))} ${n(x1)} ${n(y1)}" stroke="${C.white}" stroke-width="1.2" fill="none" opacity="0.8"/>`;
}

function fall(x0: number, y0: number, x1: number, y1: number): string {
  return `<path d="M${n(x0)} ${n(y0)} C${n(x0 + 4)} ${n((y0 + y1) / 2)} ${n(x1 - 2)} ${n((y0 + y1) / 2)} ${n(x1)} ${n(y1)}" stroke="${C.seaPale}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${n(x0)} ${n(y0)} C${n(x0 + 4)} ${n((y0 + y1) / 2)} ${n(x1 - 2)} ${n((y0 + y1) / 2)} ${n(x1)} ${n(y1)}" stroke="${C.white}" stroke-width="1.2" fill="none" opacity="0.8"/>`;
}

function banner(x: number, y: number, h: number, color: string = C.white, mark: string = C.terracotta): string {
  return `<g>${staff(x, y, x, y - h, '#8a6a48', 2.6)}<path d="M${n(x)} ${n(y - h + 2)} h38 l-8 12 l8 12 h-38 Z" fill="${color}" stroke="${C.stoneShade}" stroke-width="0.8"/><path d="M${n(x + 15)} ${n(y - h + 6)} v16 M${n(x + 8)} ${n(y - h + 14)} h14" stroke="${mark}" stroke-width="3"/></g>`;
}

function trumpet(x0: number, y0: number, x1: number, y1: number): string {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const px = -Math.sin(ang);
  const py = Math.cos(ang);
  return `<g>${staff(x0, y0, x1, y1, C.sun, 3)}<polygon points="${pts([
    [x1, y1],
    [x1 + Math.cos(ang) * 16 + px * 9, y1 + Math.sin(ang) * 16 + py * 9],
    [x1 + Math.cos(ang) * 16 - px * 9, y1 + Math.sin(ang) * 16 - py * 9],
  ])}" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="0.8"/></g>`;
}

function book(x: number, y: number, s: number): string {
  return `<g><rect x="${n(x - 16 * s)}" y="${n(y - 11 * s)}" width="${n(32 * s)}" height="${n(22 * s)}" rx="${n(2 * s)}" fill="${C.white}" stroke="${C.ochreDeep}" stroke-width="${n(1 * s)}"/><path d="M${n(x)} ${n(y - 11 * s)} V${n(y + 11 * s)}" stroke="${C.ochreDeep}" stroke-width="${n(1 * s)}"/><path d="M${n(x - 12 * s)} ${n(y - 5 * s)} h${n(9 * s)} M${n(x - 12 * s)} ${n(y)} h${n(9 * s)} M${n(x + 3 * s)} ${n(y - 5 * s)} h${n(9 * s)} M${n(x + 3 * s)} ${n(y)} h${n(9 * s)}" stroke="${C.inkSoft}" stroke-width="${n(0.8 * s)}"/></g>`;
}

function orb(x: number, y: number, s: number): string {
  return `<g><circle cx="${n(x)}" cy="${n(y)}" r="${n(9 * s)}" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="${n(1 * s)}"/><path d="M${n(x - 9 * s)} ${n(y)} h${n(18 * s)} M${n(x)} ${n(y - 9 * s)} v${n(-8 * s)} M${n(x - 4 * s)} ${n(y - 13 * s)} h${n(8 * s)}" stroke="${C.ochreDeep}" stroke-width="${n(1.4 * s)}"/></g>`;
}

function keys(x: number, y: number): string {
  const key = (rot: number) =>
    `<g transform="rotate(${rot} ${n(x)} ${n(y)})"><circle cx="${n(x)}" cy="${n(y - 22)}" r="6" fill="none" stroke="${C.ochreDeep}" stroke-width="2.4"/><path d="M${n(x)} ${n(y - 16)} V${n(y + 20)} h5 M${n(x)} ${n(y + 13)} h4" stroke="${C.ochreDeep}" stroke-width="2.4" fill="none"/></g>`;
  return key(-30) + key(30);
}

function torch(x: number, y: number, s: number): string {
  return `<g>${staff(x, y, x, y - 34 * s, '#6b4e30', 3 * s)}<path d="M${n(x)} ${n(y - 58 * s)} q${n(10 * s)} ${n(12 * s)} ${n(6 * s)} ${n(24 * s)} h${n(-12 * s)} q${n(-4 * s)} ${n(-12 * s)} ${n(6 * s)} ${n(-24 * s)} Z" fill="${C.sun}" stroke="${C.terracotta}" stroke-width="${n(1 * s)}"/></g>`;
}

function lightning(points: [number, number][]): string {
  return `<polygon points="${pts(points)}" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="1"/>`;
}

function flames(x: number, y: number, s: number): string {
  return `<g>${[-1, 0, 1]
    .map(
      (k) =>
        `<path d="M${n(x + k * 9 * s)} ${n(y)} q${n(-8 * s)} ${n(-14 * s)} ${n(2 * s)} ${n(-32 * s + Math.abs(k) * 10 * s)} q${n(10 * s)} ${n(16 * s)} ${n(2 * s)} ${n(32 * s - Math.abs(k) * 10 * s)} Z" fill="${k === 0 ? C.sun : C.terracotta}"/>`,
    )
    .join('')}</g>`;
}

function chain(x0: number, y0: number, x1: number, y1: number): string {
  return `<path d="M${n(x0)} ${n(y0)} Q${n((x0 + x1) / 2)} ${n(Math.max(y0, y1) + 14)} ${n(x1)} ${n(y1)}" stroke="#5a5560" stroke-width="2.2" stroke-dasharray="4 2" fill="none"/>`;
}

function tomettes(y: number, bottom = 460): string {
  const pat = def(
    'tomettes',
    `<pattern id="tomettes" width="24" height="14" patternUnits="userSpaceOnUse"><rect width="24" height="14" fill="#c46a45"/><path d="M0 7 L6 0 H18 L24 7 L18 14 H6 Z" fill="#b85c38" stroke="#9a4a2e" stroke-width="0.8"/></pattern>`,
  );
  return `<rect x="20" y="${n(y)}" width="260" height="${n(bottom - y)}" fill="${pat}"/><rect x="20" y="${n(y)}" width="260" height="3" fill="#9a4a2e" opacity="0.5"/>`;
}

function tablecloth(x0: number, x1: number, y: number, h: number): string {
  const pat = def(
    'vichy',
    `<pattern id="vichy" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${C.white}"/><rect width="6" height="12" fill="${C.blueMid}" opacity="0.45"/><rect width="12" height="6" fill="${C.blueMid}" opacity="0.45"/></pattern>`,
  );
  return `<rect x="${n(x0)}" y="${n(y)}" width="${n(x1 - x0)}" height="${n(h)}" fill="${pat}" stroke="${C.blue}" stroke-width="1"/><path d="M${n(x0)} ${n(y + h)} ${Array.from({ length: Math.floor((x1 - x0) / 12) }, () => `q6 6 12 0`).join(' ')}" fill="${pat}" stroke="${C.blue}" stroke-width="0.8"/>`;
}

function sarcophagus(x: number, y: number, w: number, h: number): string {
  return `<g><rect x="${n(x - w / 2)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${C.stone}" stroke="${C.stoneShade}" stroke-width="1.2"/><path d="M${n(x - w / 2 + 6)} ${n(y + h / 2)} h${n(w - 12)}" stroke="${C.stoneShade}" stroke-width="1"/><rect x="${n(x - w / 2 - 4)}" y="${n(y - 6)}" width="${n(w + 8)}" height="7" fill="${C.stoneShade}" transform="rotate(-8 ${n(x - w / 2)} ${n(y)})"/></g>`;
}

const S = (i: number) => SKIN[i % SKIN.length];
const HR = (i: number) => HAIR[i % HAIR.length];

/* ---------- The cards ---------- */

const MAJORS: (() => string)[] = [
  // 0 The Fool: a traveller with his bundle and little dog at the edge of the lavender
  () =>
    sky('day', 320) +
    sun(226, 82, 22) +
    cloud(76, 76, 0.9) +
    alpilles(258, 3) +
    lavenderField(300, 460, 9, 112) +
    `<path d="M232 300 L280 300 L280 460 L250 460 Q236 390 232 300 Z" fill="#c9b58c"/><path d="M232 300 Q236 390 250 460" stroke="${C.stoneShade}" stroke-width="2" fill="none"/>` +
    staff(178, 232, 92, 190, '#8a6a48', 3) +
    `<path d="M80 178 q14 -10 22 8 q-2 16 -18 14 q-14 -6 -4 -22 Z" fill="${C.terracotta}" stroke="#7a3a24" stroke-width="1"/><circle cx="88" cy="186" r="1.6" fill="${C.white}"/><circle cx="95" cy="192" r="1.6" fill="${C.white}"/>` +
    figure({
      x: 140,
      y: 432,
      h: 236,
      kind: 'm',
      skin: S(0),
      hair: HR(2),
      dress: '#e3b048',
      over: C.terracotta,
      sash: C.blue,
      trousers: '#6d7a3c',
      hat: 'straw',
      left: [104, 302],
      right: [178, 234],
    }) +
    lavenderSprig(104, 304, 26, -6) +
    dog(204, 440, 1.25, '#f5f0e6', -1),

  // I The Magician: a market stall with the four suit tools on a Provençal cloth
  () =>
    sky('warm', 360) +
    alpilles(300, 5) +
    hills(330, '#b9b47a', 9, 8) +
    grass(350, '#a3a066') +
    lemniscate(150, 74, 1.1) +
    figure({
      x: 150,
      y: 450,
      h: 280,
      kind: 'm',
      skin: S(1),
      hair: HR(0),
      dress: C.terracotta,
      over: '#f1e3c0',
      sash: C.blue,
      hat: 'felt',
      left: [104, 352],
      right: [204, 136],
    }) +
    staff(204, 150, 206, 96, C.white, 4) +
    `<circle cx="206" cy="94" r="4" fill="${C.sun}"/>` +
    tablecloth(42, 258, 356, 34) +
    `<rect x="52" y="390" width="8" height="66" fill="#7a5a3a"/><rect x="240" y="390" width="8" height="66" fill="#7a5a3a"/>` +
    emblem('cups', 74, 338, 0.62) +
    emblem('pentacles', 222, 342, 0.62) +
    emblem('swords', 120, 346, 0.5, 90) +
    emblem('wands', 186, 346, 0.5, 70) +
    lavenderSprig(240, 356, 22, 4) +
    lavenderSprig(246, 356, 20, 8),

  // II The High Priestess: veiled, between two cypress pillars, under the moon
  () =>
    sky('night', 460) +
    stars(202, 26) +
    moon(150, 70, 18) +
    `<rect x="78" y="118" width="144" height="300" fill="${def(
      'veilpat',
      `<pattern id="veilpat" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#6a5a9c"/><circle cx="10" cy="10" r="2.6" fill="${C.lavenderPale}"/><circle cx="0" cy="0" r="1.4" fill="${C.sun}"/><circle cx="20" cy="20" r="1.4" fill="${C.sun}"/></pattern>`,
    )}" opacity="0.9"/>` +
    cypress(62, 424, 300, 50) +
    cypress(238, 424, 300, 50) +
    `<rect x="20" y="418" width="260" height="42" fill="#3e4a74"/>` +
    water(150, 446, 220, 20) +
    figure({
      x: 150,
      y: 424,
      h: 270,
      pose: 'sit',
      skin: S(0),
      hair: HR(3),
      dress: C.blueMid,
      over: '#e9e4f2',
      hat: 'veil',
      hatColor: '#dfe4f2',
      left: [122, 318],
      right: [176, 318],
    }) +
    moonCrown(150, 424, 270) +
    book(150, 320, 1),

  // III The Empress: crowned with stars among wheat and sunflowers
  () =>
    sky('warm', 340) +
    sun(240, 70, 18, false) +
    hills(296, '#c4b98a', 31, 10) +
    oliveTree(60, 330, 0.7, 4) +
    wheatField(318, 7) +
    chair(150, 440, 260, '#8a5a34') +
    figure({
      x: 150,
      y: 440,
      h: 260,
      pose: 'sit',
      skin: S(2),
      hair: HR(0),
      dress: C.rose,
      over: '#f6e7c8',
      shawl: C.terracotta,
      hat: 'stars',
      left: [110, 322],
      right: [196, 250],
    }) +
    staff(196, 330, 200, 210, C.olive, 3) +
    sunflower(200, 204, 11) +
    `<g transform="translate(112 330)"><path d="M-18 -18 h36 v14 q0 18 -18 24 q-18 -6 -18 -24 Z" fill="${C.white}" stroke="${C.ochreDeep}" stroke-width="1.2"/>${sunflower(0, -2, 8)}</g>` +
    sunflower(42, 440, 13) +
    sunflower(262, 446, 14) +
    sunflower(250, 410, 9),

  // IV The Emperor: on a stone throne before Roman arches
  () =>
    sky('dusk', 330) +
    alpilles(280, 13, '#a99bb5', '#8e80a0') +
    `<g opacity="0.95">${[48, 104, 160, 216, 272].map((x) => arch(x, 318, 52, 74, '#e6c991', '#b48a4e')).join('')}</g>` +
    `<rect x="20" y="236" width="260" height="10" fill="#d8b67a"/>` +
    grass(318, '#b5a77a') +
    throne(150, 446, 290, C.stone, C.terracotta) +
    `<circle cx="92" cy="216" r="10" fill="${C.stoneShade}"/><path d="M86 210 q-8 4 -4 12 M98 210 q8 4 4 12" stroke="#9a8460" stroke-width="2.4" fill="none"/><circle cx="208" cy="216" r="10" fill="${C.stoneShade}"/><path d="M202 210 q-8 4 -4 12 M214 210 q8 4 4 12" stroke="#9a8460" stroke-width="2.4" fill="none"/>` +
    figure({
      x: 150,
      y: 446,
      h: 270,
      pose: 'sit',
      kind: 'm',
      skin: S(1),
      hair: HR(4),
      beard: '#e6e2da',
      dress: '#8a2e2a',
      over: '#d6c39a',
      cape: '#5a2430',
      hat: 'crown',
      left: [110, 300],
      right: [196, 244],
    }) +
    staff(196, 300, 196, 176, C.sun, 3.4) +
    `<circle cx="196" cy="170" r="7" fill="${C.sun}" stroke="${C.ochreDeep}"/>` +
    orb(108, 292, 1),

  // V The Hierophant: blessing in a Romanesque chapel, two listeners before him
  () =>
    `<rect x="20" y="20" width="260" height="440" fill="#e2d3b2"/>` +
    `<g stroke="#cdb994" stroke-width="1">${Array.from({ length: 16 }, (_, i) => `<line x1="20" y1="${36 + i * 26}" x2="280" y2="${36 + i * 26}"/>`).join('')}</g>` +
    arch(150, 420, 220, 380, C.stone, '#c7b58c') +
    `<path d="M150 70 a22 22 0 0 1 22 22 v40 h-44 v-40 a22 22 0 0 1 22 -22 Z" fill="#8fb0d8" stroke="${C.stoneShade}" stroke-width="2"/><path d="M150 76 v54 M132 104 h36" stroke="${C.sun}" stroke-width="2"/>` +
    tomettes(410) +
    column(56, 410, 260, 20) +
    column(244, 410, 260, 20) +
    throne(150, 420, 250, '#d8c49a', C.terracotta) +
    figure({
      x: 150,
      y: 420,
      h: 250,
      pose: 'sit',
      kind: 'm',
      skin: S(3),
      hair: HR(4),
      beard: '#f0ece4',
      dress: '#b8483a',
      over: C.white,
      hat: 'mitre',
      left: [108, 284],
      right: [192, 214],
    }) +
    staff(108, 300, 104, 168, C.sun, 3) +
    `<path d="M96 176 h16 M94 188 h20 M98 166 h12" stroke="${C.sun}" stroke-width="3"/>` +
    figure({ x: 78, y: 458, h: 120, kind: 'f', skin: S(0), hair: HR(1), dress: C.lavender, shawl: C.blueMid, hat: 'arles', left: [62, 420], right: [96, 404] }) +
    figure({ x: 222, y: 458, h: 120, kind: 'm', skin: S(2), hair: HR(0), dress: C.olive, over: '#efe1c0', sash: C.terracotta, left: [206, 404], right: [238, 420] }) +
    keys(150, 446),

  // VI The Lovers: a couple under an olive tree, blessed from the clouds
  () =>
    sky('day', 330) +
    rays(150, 96, 170, 20, C.sunPale, 0.5) +
    cloud(150, 150, 1.6) +
    figure({ x: 150, y: 168, h: 120, kind: 'f', skin: S(1), hair: HR(2), dress: C.white, wings: '#f4eefa', hat: 'laurel', left: [112, 92], right: [188, 92], float: true }) +
    cloud(110, 172, 1.1) +
    cloud(196, 176, 1.2) +
    alpilles(290, 17) +
    lavenderField(316, 460, 9) +
    oliveTree(150, 336, 0.95, 6) +
    figure({ x: 98, y: 444, h: 214, kind: 'f', skin: S(0), hair: HR(1), dress: C.blueMid, over: '#f3ead6', shawl: C.terracotta, hat: 'arles', left: [64, 360], right: [146, 330] }) +
    figure({ x: 204, y: 446, h: 222, kind: 'm', skin: S(2), hair: HR(3), dress: C.white, over: C.olive, sash: C.terracotta, trousers: '#5a4a3e', hat: 'felt', left: [154, 330], right: [238, 360] }),

  // VII The Chariot: a painted cart under a starry canopy, drawn by two horses
  () =>
    sky('warm', 340) +
    village(210, 300, 0.9) +
    hills(306, '#c4b98a', 41, 8) +
    grass(322, '#b2a874') +
    path(150, 322, 140, 460, 30, 170, '#e4d3ad') +
    horse(206, 446, 0.92, '#5a4438', '#2e241e') +
    horse(186, 452, 0.98, '#efeae0', '#cfc8ba') +
    `<path d="M150 392 L218 382" stroke="#6b4e30" stroke-width="3"/>` +
    `<rect x="44" y="330" width="112" height="70" rx="6" fill="${C.blue}" stroke="${C.sun}" stroke-width="2"/>` +
    `<g fill="${C.sun}">${[64, 100, 136].map((x) => `<polygon points="${pts(starPts(x, 364, 7))}"/>`).join('')}</g>` +
    figure({
      x: 100,
      y: 372,
      h: 190,
      kind: 'm',
      skin: S(3),
      hair: HR(3),
      dress: '#d8dce6',
      over: C.blueMid,
      sash: C.terracotta,
      hat: 'helmet',
      left: [70, 300],
      right: [134, 258],
      float: true,
    }) +
    `<rect x="44" y="330" width="112" height="70" rx="6" fill="${C.blue}" stroke="${C.sun}" stroke-width="2"/><g fill="${C.sun}">${[64, 100, 136].map((x) => `<polygon points="${pts(starPts(x, 364, 7))}"/>`).join('')}</g>` +
    staff(134, 262, 140, 190, C.sun, 3) +
    `<circle cx="140" cy="186" r="5" fill="${C.sun}"/>` +
    `<path d="M40 176 L40 330 M160 176 L160 330" stroke="#8a6a48" stroke-width="4"/><path d="M30 182 Q100 150 170 182 L170 192 Q100 162 30 192 Z" fill="${C.blue}" stroke="${C.sun}" stroke-width="1.4"/><g fill="${C.sun}">${[56, 84, 116, 144].map((x) => `<circle cx="${x}" cy="${178 - Math.sin(((x - 30) / 140) * Math.PI) * 14}" r="2.2"/>`).join('')}</g>` +
    `<circle cx="78" cy="410" r="34" fill="none" stroke="#7a5a3a" stroke-width="6"/><g stroke="#7a5a3a" stroke-width="3">${[0, 30, 60, 90, 120, 150].map((a) => `<line x1="${n(78 + Math.cos((a * Math.PI) / 180) * 32)}" y1="${n(410 + Math.sin((a * Math.PI) / 180) * 32)}" x2="${n(78 - Math.cos((a * Math.PI) / 180) * 32)}" y2="${n(410 - Math.sin((a * Math.PI) / 180) * 32)}"/>`).join('')}</g><circle cx="78" cy="410" r="6" fill="${C.ochre}"/>`,

  // VIII Strength: a woman calming a lion among sunflowers
  () =>
    sky('warm', 320) +
    hills(280, '#c4b98a', 51, 10) +
    mas(232, 300, 0.5) +
    sunflowerField(300, 51) +
    lemniscate(108, 92, 1) +
    lion(194, 452, 1.25) +
    figure({
      x: 106,
      y: 448,
      h: 262,
      skin: S(1),
      hair: HR(2),
      dress: C.white,
      over: '#f3e8cf',
      shawl: C.rose,
      hat: 'laurel',
      left: [166, 354],
      right: [184, 378],
    }) +
    `<path d="M70 260 q36 30 72 0" stroke="${C.rose}" stroke-width="4" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>`,

  // IX The Hermit: an old shepherd with his lantern on a night path
  () =>
    sky('night', 460) +
    stars(909, 30) +
    alpilles(250, 19, '#5d6290', '#4a4f7c') +
    hills(300, '#3e4672', 23, 18) +
    hills(352, '#343c66', 29, 14) +
    path(170, 300, 120, 460, 6, 110, '#59628e') +
    figure({
      x: 128,
      y: 446,
      h: 290,
      skin: S(1),
      hair: '#d8d2c8',
      beard: '#eeeae2',
      dress: '#6e6250',
      over: '#8a7c66',
      hat: 'hood',
      hatColor: '#5e5244',
      left: [96, 340],
      right: [198, 214],
    }) +
    staff(96, 230, 90, 448, '#8a6a48', 4) +
    lantern(200, 236, 1.2),

  // X The Wheel of Fortune: a windmill turning on its hill, the four suits around it
  () =>
    sky('day', 330) +
    cloud(64, 72, 0.8) +
    cloud(236, 64, 0.7) +
    rays(150, 196, 200, 24, C.sunPale, 0.4) +
    alpilles(300, 31) +
    lavenderField(340, 460, 9) +
    `<path d="M40 460 Q150 250 260 460 Z" fill="#b2a874"/>` +
    windmill(150, 372, 1.7, 18) +
    emblem('wands', 50, 112, 0.7, -20) +
    emblem('cups', 250, 116, 0.7) +
    emblem('swords', 46, 400, 0.6, 20) +
    emblem('pentacles', 254, 404, 0.75) +
    cicada(150, 430, 1),

  // XI Justice: sword and scales under a stone arcade, on a tomette floor
  () =>
    `<rect x="20" y="20" width="260" height="440" fill="#e8d6b0"/>` +
    sky('day', 360).replace('<rect x="20" y="20"', '<rect x="60" y="90"').replace('width="260"', 'width="180"') +
    arch(150, 360, 200, 300, C.stone, '#cdb994') +
    column(46, 380, 300, 24) +
    column(254, 380, 300, 24) +
    tomettes(372) +
    throne(150, 446, 260, '#d8c49a', C.terracotta) +
    figure({
      x: 150,
      y: 446,
      h: 270,
      pose: 'sit',
      skin: S(3),
      hair: HR(3),
      dress: '#a8302a',
      over: '#e8dcc0',
      shawl: C.ochre,
      hat: 'crown',
      left: [100, 286],
      right: [198, 260],
    }) +
    emblem('swords', 200, 214, 1.5) +
    scales(98, 262, 1.05),

  // XII The Hanged Man: hanging serenely from an olive bough
  () =>
    sky('day', 360) +
    alpilles(320, 41) +
    grass(352, '#a3a066') +
    `<path d="M58 460 C52 360 66 200 62 90 M242 460 C248 360 234 200 238 90" stroke="#7a6248" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M44 96 H256" stroke="#7a6248" stroke-width="10" stroke-linecap="round"/>` +
    oliveBranch(40, 92, 100, 66, 9, 3) +
    oliveBranch(260, 92, 200, 64, 9, 3) +
        `<circle cx="150" cy="352" r="30" fill="${C.sunPale}" opacity="0.6"/>` +
    `<g transform="rotate(180 150 240)">${figure({
      x: 150,
      y: 352,
      h: 230,
      kind: 'm',
      skin: S(2),
      hair: HR(1),
      dress: C.blueMid,
      over: C.terracotta,
      sash: C.sun,
      trousers: '#d8b25a',
      eyesClosed: true,
      left: [128, 250],
      right: [172, 250],
      float: true,
    })}</g>` +
    // Ropes from the bough to each ankle, tied with a small loop.
    `<g stroke="#8a6a48" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M142 98 V134"/><path d="M158 98 V134"/><path d="M138 132 h24"/></g>`,

  // XIII Death: the harvest at sunset; the scythe clears the field for what comes next
  () =>
    sky('dusk', 340) +
    sun(220, 300, 26, false) +
    hills(304, '#8a6a7a', 61, 10) +
    wheatField(318, 13) +
    `<g fill="${C.ochre}" stroke="${C.ochreDeep}" stroke-width="0.8"><path d="M52 452 l10 -40 l10 40 Z"/><path d="M232 456 l12 -46 l12 46 Z"/></g>` +
    figure({
      x: 140,
      y: 446,
      h: 280,
      skull: true,
      dress: '#2e2a3a',
      over: '#3c374a',
      hat: 'hood',
      hatColor: '#24202e',
      left: [100, 300],
      right: [178, 248],
    }) +
    scythe(98, 440, 186, 132) +
    lavenderSprig(66, 450, 30, -4) +
    lavenderSprig(220, 452, 34, 6),

  // XIV Temperance: an angel pouring between two faience cups, one foot in the stream
  () =>
    sky('dawn', 330) +
    sun(226, 270, 18, false) +
    alpilles(270, 71) +
    path(226, 280, 150, 460, 4, 140, '#e4d3ad') +
    grass(300, '#a7ae74') +
    water(150, 432, 200, 44) +
    `<g>${[44, 58, 240, 256].map((x, i) => lavenderSprig(x, 456 - (i % 2) * 6, 40, i % 2 ? 4 : -4)).join('')}</g>` +
    figure({
      x: 150,
      y: 430,
      h: 284,
      skin: S(0),
      hair: HR(2),
      dress: C.white,
      over: '#e6e1ee',
      shawl: C.lavender,
      wings: '#f4eefa',
      left: [104, 316],
      right: [194, 236],
    }) +
    emblem('cups', 196, 230, 0.7, -20) +
    emblem('cups', 104, 320, 0.7, 18) +
    stream(184, 216, 110, 304, -18) +
    star(150, 160, 7, 8, C.sun),

  // XV The Devil: a horned figure on a stone block, two chained figures below
  () =>
    `<rect x="20" y="20" width="260" height="440" fill="${def('dark', `<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1b24"/><stop offset="1" stop-color="#5a2a2a"/></linearGradient>`)}"/>` +
    stars(1515, 14, 26, 140) +
    `<rect x="94" y="300" width="112" height="70" fill="#6a5a54" stroke="#4a3e3a" stroke-width="1.4"/><rect x="20" y="370" width="260" height="90" fill="#3a2628"/>` +
    figure({
      x: 150,
      y: 304,
      h: 230,
      kind: 'm',
      skin: '#c9805a',
      hair: '#2a1a1a',
      dress: '#3a2a3a',
      over: '#5a2a2a',
      hat: 'horns',
      wings: '#4a3a4a',
      left: [104, 160],
      right: [196, 214],
    }) +
    torch(196, 236, 1) +
    `<circle cx="300" cy="0" r="0"/>` +
    chain(108, 330, 82, 368) +
    chain(192, 330, 218, 368) +
    figure({ x: 78, y: 452, h: 150, kind: 'f', skin: S(0), hair: HR(1), dress: '#8a7f8c', hat: 'none', left: [60, 410], right: [96, 412] }) +
    figure({ x: 222, y: 452, h: 154, kind: 'm', skin: S(2), hair: HR(0), dress: '#7f8a8c', trousers: '#4a4a52', left: [204, 412], right: [240, 410] }),

  // XVI The Tower: lightning strikes the bell tower in the mistral
  () =>
    sky('storm', 380) +
    cloud(76, 60, 1.3, '#585a78', 0.95) +
    cloud(220, 70, 1.5, '#585a78', 0.95) +
    wind(30, 120, 0.8, '#d6d6e6') +
    lightning([
      [232, 40],
      [196, 104],
      [214, 106],
      [172, 166],
      [188, 168],
      [152, 216],
      [204, 150],
      [186, 148],
      [222, 100],
      [204, 98],
    ]) +
    hills(380, '#6a6a5a', 81, 12) +
    village(70, 400, 0.6) +
    belltower(150, 440, 1.6) +
    flames(150, 206, 1.1) +
    `<g fill="${C.stoneShade}">${[
      [92, 230, 10],
      [212, 260, 12],
      [100, 300, 8],
      [222, 330, 9],
    ]
      .map(([x, y, s]) => `<rect x="${x}" y="${y}" width="${s}" height="${s * 0.8}" transform="rotate(${x % 40} ${x} ${y})"/>`)
      .join('')}</g>` +
    `<g transform="rotate(-150 70 300)">${figure({ x: 70, y: 340, h: 100, kind: 'm', skin: S(1), hair: HR(0), dress: C.terracotta, hat: 'none', float: true })}</g>` +
    `<g transform="rotate(160 232 292)">${figure({ x: 232, y: 334, h: 100, kind: 'f', skin: S(3), hair: HR(3), dress: C.blueMid, float: true })}</g>`,

  // XVII The Star: pouring water into the village fountain under the stars
  () =>
    sky('night', 460) +
    stars(1717, 24, 26, 260) +
    star(150, 92, 34, 8, C.sun, 0.38) +
    [
      [56, 64],
      [244, 64],
      [72, 150],
      [228, 150],
      [96, 214],
      [204, 214],
      [150, 186],
    ]
      .map(([x, y]) => star(x, y, 10, 8, '#f6e7b4', 0.38))
      .join('') +
    alpilles(320, 91, '#4e5688', '#3e4676') +
    grass(352, '#4d5a4a') +
    oliveTree(250, 360, 0.6, 7) +
    `<path d="M244 312 q6 -6 12 0 l-6 4 Z" fill="#2a2a33"/>` +
    fountain(190, 446, 1.05) +
    figure({ x: 96, y: 446, h: 250, pose: 'kneel', skin: S(1), hair: HR(2), dress: C.blueMid, over: '#dfe6f2', shawl: C.lavender, left: [62, 360], right: [146, 330] }) +
    emblem('cups', 150, 322, 0.6, 60) +
    emblem('cups', 60, 356, 0.6, -50) +
    fall(160, 322, 168, 410) +
    fall(50, 362, 44, 444),

  // XVIII The Moon: two dogs howl between two towers; a crayfish leaves the pond
  () =>
    sky('night', 460) +
    stars(1818, 16, 26, 200) +
    rays(150, 120, 150, 18, '#f7ecc4', 0.05) +
    moon(156, 116, 42) +
    `<g fill="#f6e7b4">${[96, 124, 178, 206].map((x, i) => `<path d="M${x} ${178 + (i % 2) * 14} q4 8 0 12 q-4 -4 0 -12 Z"/>`).join('')}</g>` +
    alpilles(300, 101, '#4e5688', '#3e4676') +
    `<rect x="36" y="218" width="40" height="160" fill="#cdb994"/><path d="M32 222 L56 188 L80 222 Z" fill="${C.terracotta}"/><rect x="50" y="250" width="12" height="18" rx="6" fill="#2a2e44"/>` +
    `<rect x="224" y="218" width="40" height="160" fill="#cdb994"/><path d="M220 222 L244 188 L268 222 Z" fill="${C.terracotta}"/><rect x="238" y="250" width="12" height="18" rx="6" fill="#2a2e44"/>` +
    grass(372, '#45524a') +
    path(150, 300, 150, 420, 4, 60, '#7a7a90') +
    dog(98, 410, 1.2, '#f5f0e6', 1, true) +
    dog(202, 410, 1.2, '#a8a09a', -1, true) +
    water(150, 438, 200, 40) +
    crayfish(150, 424, 0.8),

  // XIX The Sun: a child rides a white horse before a wall of sunflowers
  () =>
    sky('warm', 340) +
    rays(150, 100, 260, 28, C.sunPale, 0.55) +
    sun(150, 100, 40) +
    `<rect x="20" y="300" width="260" height="34" fill="${C.stone}" stroke="${C.stoneShade}" stroke-width="1"/><g stroke="${C.stoneShade}" stroke-width="0.8">${[40, 80, 120, 160, 200, 240].map((x) => `<line x1="${x}" y1="300" x2="${x}" y2="334"/>`).join('')}<line x1="20" y1="317" x2="280" y2="317"/></g>` +
    [36, 70, 104, 196, 230, 264].map((x, i) => sunflower(x, 270 + (i % 2) * 10, 14)).join('') +
    grass(334, '#b8b26e') +
    horse(146, 450, 1.08, '#f5f2ea', '#d9d2c4') +
    saddle(142, 450, 1.08, C.terracotta) +
    figure({ x: 138, y: 392, h: 120, kind: 'child', pose: 'sit', skin: S(2), hair: HR(2), dress: C.sun, over: undefined, hat: 'laurel', left: [112, 340], right: [170, 330], float: true }) +
    `<rect x="136" y="380" width="7" height="24" rx="3" fill="${S(2)}"/>` +
    banner(172, 336, 90, C.terracotta, C.sun),

  // XX Judgement: an angel's trumpet wakes three figures from their stone boxes
  () =>
    sky('dawn', 360) +
    rays(150, 96, 220, 24, C.white, 0.35) +
    cloud(150, 150, 2.2) +
    figure({ x: 150, y: 156, h: 120, kind: 'f', skin: S(0), hair: HR(2), dress: C.white, wings: '#f4eefa', left: [112, 104], right: [182, 110], float: true }) +
    trumpet(176, 110, 232, 160) +
    `<path d="M196 128 l24 -6 l2 16 l-24 6 Z" fill="${C.white}" stroke="${C.stoneShade}" stroke-width="0.6"/><path d="M206 126 v14 M200 132 h14" stroke="${C.terracotta}" stroke-width="2"/>` +
    cloud(92, 176, 1.2) +
    cloud(214, 182, 1.2) +
    sea(330) +
    alpilles(314, 111) +
    grass(380, '#a7ae74') +
    figure({ x: 72, y: 432, h: 150, kind: 'f', skin: S(1), hair: HR(1), dress: '#e6e1ee', left: [46, 316], right: [100, 316], float: true }) +
    figure({ x: 150, y: 430, h: 140, kind: 'child', skin: S(3), hair: HR(3), dress: C.white, left: [126, 322], right: [174, 322], float: true }) +
    figure({ x: 228, y: 432, h: 156, kind: 'm', skin: S(2), hair: HR(0), dress: '#dfe4ec', left: [200, 316], right: [254, 316], float: true }) +
    sarcophagus(72, 404, 84, 50) +
    sarcophagus(150, 408, 70, 46) +
    sarcophagus(228, 404, 84, 50),

  // XXI The World: a dancer in a wreath of olive and lavender; the four suits in the corners
  () =>
    sky('dusk', 460) +
    stars(2121, 18, 26, 440) +
    `<ellipse cx="150" cy="242" rx="92" ry="150" fill="#f4ecdc" opacity="0.18"/>` +
    worldWreath(150, 242, 86, 144) +
    figure({ x: 150, y: 362, h: 220, skin: S(2), hair: HR(0), dress: C.lavender, over: '#efe9f6', shawl: C.terracotta, left: [102, 214], right: [198, 278] }) +
    `<path d="M112 210 C80 260 130 300 104 352 M196 274 C226 300 190 340 214 372" stroke="${C.terracottaPale}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    emblem('wands', 102, 200, 0.45) +
    emblem('wands', 198, 266, 0.45) +
    cloud(56, 66, 0.9) +
    cloud(244, 66, 0.9) +
    cloud(56, 418, 0.9) +
    cloud(244, 418, 0.9) +
    emblem('cups', 56, 56, 0.6) +
    emblem('wands', 244, 54, 0.55, 20) +
    emblem('swords', 56, 408, 0.5) +
    emblem('pentacles', 244, 410, 0.7),
];

function moonCrown(x: number, ground: number, h: number): string {
  const hh = h * 0.8;
  const r = h * 0.085;
  const hy = ground - hh + r;
  return `<path d="M${n(x - r * 0.9)} ${n(hy - r * 1.3)} A${n(r * 0.9)} ${n(r * 0.9)} 0 0 0 ${n(x + r * 0.9)} ${n(hy - r * 1.3)} A${n(r * 1.05)} ${n(r * 1.05)} 0 0 1 ${n(x - r * 0.9)} ${n(hy - r * 1.3)} Z" fill="#f6e7b4" stroke="${C.ochreDeep}" stroke-width="0.6"/><circle cx="${n(x)}" cy="${n(hy - r * 0.95)}" r="${n(r * 0.3)}" fill="#f6e7b4" stroke="${C.ochreDeep}" stroke-width="0.6"/>`;
}

function worldWreath(cx: number, cy: number, rx: number, ry: number): string {
  let out = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#7a6248" stroke-width="2"/>`;
  const count = 40;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    const deg = (Math.atan2(Math.sin(a) * ry, Math.cos(a) * rx) * 180) / Math.PI + 90;
    out +=
      i % 4 === 0
        ? `<g transform="rotate(${n(deg)} ${n(x)} ${n(y)})"><ellipse cx="${n(x - 3)}" cy="${n(y)}" rx="2" ry="4.4" fill="${C.lavender}"/><ellipse cx="${n(x + 3)}" cy="${n(y)}" rx="2" ry="4.4" fill="${C.lavenderDeep}"/></g>`
        : `<ellipse cx="${n(x)}" cy="${n(y)}" rx="9" ry="3" fill="${i % 2 ? C.olive : C.sage}" transform="rotate(${n(deg + (i % 2 ? 30 : -30))} ${n(x)} ${n(y)})"/>`;
  }
  out += `<path d="M${cx - 14} ${cy - ry - 4} q14 10 28 0 M${cx - 14} ${cy + ry + 4} q14 -10 28 0" stroke="${C.terracotta}" stroke-width="5" fill="none"/>`;
  return out;
}

export function majors(): Record<string, string> {
  const out: Record<string, string> = {};
  MAJORS.forEach((draw, num) => {
    out[`major-${num}`] = card({ label: ROMAN[num], body: draw() });
  });
  return out;
}

export const MAJOR_COUNT = MAJORS.length;
