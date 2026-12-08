// The 22 Major Arcana as scenes from a night city of light, keeping each
// card's traditional symbols: the Fool's dog and cliff edge, the Priestess's
// two pillars (server towers B and J), the Wheel, the Tower and its
// lightning, the Star's two streams, the Moon's dog, wolf and crayfish.
import { emblem } from './emblems.ts';
import {
  beast,
  bolt,
  C,
  card,
  chamfer,
  crayfish,
  figure,
  glow,
  grid,
  lit,
  moon,
  mountains,
  n,
  network,
  pentagram,
  pillar,
  poly,
  rain,
  rays,
  ring,
  sky,
  skyline,
  star,
  stars,
  sunDisc,
  throne,
  waves,
} from './lib.ts';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/* ---------- Props ---------- */

const lemniscate = (cx: number, cy: number, w: number, color: string): string =>
  lit(color, 1.6, `<path d="M${n(cx)} ${n(cy)} C${n(cx - w * 0.2)} ${n(cy - w * 0.32)} ${n(cx - w * 0.5)} ${n(cy - w * 0.32)} ${n(cx - w * 0.5)} ${n(cy)} C${n(cx - w * 0.5)} ${n(cy + w * 0.32)} ${n(cx - w * 0.2)} ${n(cy + w * 0.32)} ${n(cx)} ${n(cy)} C${n(cx + w * 0.2)} ${n(cy - w * 0.32)} ${n(cx + w * 0.5)} ${n(cy - w * 0.32)} ${n(cx + w * 0.5)} ${n(cy)} C${n(cx + w * 0.5)} ${n(cy + w * 0.32)} ${n(cx + w * 0.2)} ${n(cy + w * 0.32)} ${n(cx)} ${n(cy)}"/>`);

const staff = (x0: number, y0: number, x1: number, y1: number, color: string, tip = true): string =>
  lit(color, 2.2, `<path d="M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)}"/>`) + (tip ? `<circle cx="${n(x1)}" cy="${n(y1)}" r="3.4" fill="${C.white}" filter="${glow()}"/>` : '');

function scales(x: number, y: number, color: string): string {
  return lit(
    color,
    1.3,
    `<path d="M${n(x)} ${n(y - 8)} V${n(y + 30)} M${n(x - 26)} ${n(y)} H${n(x + 26)} M${n(x - 26)} ${n(y)} L${n(x - 34)} ${n(y + 22)} M${n(x - 26)} ${n(y)} L${n(x - 18)} ${n(y + 22)} M${n(x + 26)} ${n(y)} L${n(x + 18)} ${n(y + 22)} M${n(x + 26)} ${n(y)} L${n(x + 34)} ${n(y + 22)} M${n(x - 36)} ${n(y + 22)} Q${n(x - 26)} ${n(y + 30)} ${n(x - 16)} ${n(y + 22)} Z M${n(x + 16)} ${n(y + 22)} Q${n(x + 26)} ${n(y + 30)} ${n(x + 36)} ${n(y + 22)} Z"/>`,
  );
}

function key(x: number, y: number, rot: number, color: string): string {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot})">${lit(color, 1.6, '<circle cx="0" cy="-26" r="7"/><path d="M0 -19 V22 M0 12 H8 M0 18 H6"/>')}</g>`;
}

function lantern(x: number, y: number, color: string): string {
  return `<path d="M${n(x)} ${n(y - 18)} V${n(y - 12)}" stroke="${color}" stroke-width="1.2"/><path d="${chamfer(x - 9, y - 12, 18, 24, 4)}" fill="${color}" fill-opacity="0.15" stroke="${color}" stroke-width="1.3" filter="${glow()}"/>${star(x, y, 6, 6, C.white, 0.45)}`;
}

function trumpet(x0: number, y0: number, x1: number, y1: number, color: string): string {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const px = Math.cos(a + Math.PI / 2) * 9;
  const py = Math.sin(a + Math.PI / 2) * 9;
  return lit(color, 1.6, `<path d="M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)} M${n(x1 + px)} ${n(y1 + py)} L${n(x1 - px)} ${n(y1 - py)}"/>`) + rays(x1, y1, 46, 10, color, 0.4);
}

function banner(x: number, y: number, color: string, mark: string): string {
  return lit(color, 1.4, `<path d="M${n(x)} ${n(y)} V${n(y + 120)}"/><path d="M${n(x)} ${n(y + 4)} H${n(x + 44)} L${n(x + 36)} ${n(y + 18)} L${n(x + 44)} ${n(y + 32)} H${n(x)}"/>`) + mark;
}

/** A plain rose mark: five petals in light. */
const rose = (x: number, y: number, color: string): string =>
  lit(color, 1, [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${n(x)}" cy="${n(y - 4)}" rx="2.6" ry="4.4" transform="rotate(${a} ${n(x)} ${n(y)})"/>`).join('') + `<circle cx="${n(x)}" cy="${n(y)}" r="1.6"/>`);

function tower(x: number, base: number, w: number, h: number, color: string): string {
  let win = '';
  for (let y = base - h + 30; y < base - 20; y += 26) win += `<rect x="${n(x - 5)}" y="${n(y)}" width="10" height="12" fill="${C.amber}" opacity="0.8"/>`;
  return `<path d="${poly([
    [x - w / 2, base],
    [x - w / 2 + 6, base - h],
    [x + w / 2 - 6, base - h],
    [x + w / 2, base],
  ], true)}" fill="#090d1a"/>${lit(color, 1.4, `<path d="${poly([
    [x - w / 2, base],
    [x - w / 2 + 6, base - h],
    [x + w / 2 - 6, base - h],
    [x + w / 2, base],
  ])}"/>`)}${win}`;
}

function pod(x: number, base: number, color: string): string {
  return `<path d="${chamfer(x - 22, base - 22, 44, 22, 5)}" fill="#090d1a" stroke="${color}" stroke-width="1.2" filter="${glow()}"/>`;
}

function fireLines(x: number, y: number, w: number, color: string): string {
  let d = '';
  for (let i = 0; i < 7; i++) {
    const fx = x - w / 2 + (i + 0.5) * (w / 7);
    d += `M${n(fx)} ${n(y)} q${n(-4)} ${n(-10)} 0 ${n(-18 - (i % 3) * 6)} q4 8 2 ${n(18 + (i % 3) * 6)}`;
  }
  return lit(color, 1.2, `<path d="${d}"/>`);
}

/* ---------- The 22 scenes ---------- */

const MAJORS: (() => string)[] = [
  // 0 The Fool: steps toward the edge of a lit platform; the robot dog follows
  () =>
    sky('dawn', 460) +
    stars(1, 26, 30, 200) +
    sunDisc(220, 90, 26, C.white, C.amber) +
    mountains(330, 2, C.violet, 90) +
    `<path d="M20 360 L210 340 L232 460 H20 Z" fill="#090d1a"/>` +
    lit(C.cyan, 1.4, '<path d="M20 360 L210 340 L232 460"/>') +
    `<path d="M40 380 L200 362 M50 410 L210 392 M60 440 L218 424" stroke="${C.cyan}" stroke-width="0.6" opacity="0.4"/>` +
    figure({ x: 156, y: 352, h: 200, color: C.amber, trim: C.cyan, robe: false, stride: 12, head: 'circlet', left: [104, 232], right: [200, 214] }) +
    staff(104, 232, 84, 184, C.cyan, false) +
    `<rect x="72" y="170" width="16" height="16" fill="${C.cyan}" fill-opacity="0.3" stroke="${C.cyan}" stroke-width="1.2" filter="${glow()}"/>` +
    rose(204, 206, C.white) +
    beast('dog', 72, 356, 0.9, C.white, 1, true),

  // I The Magician: one hand raises a rod of light, the other points down
  () =>
    sky('violet', 460) +
    stars(11, 30, 30, 240) +
    network(12, 10, 30, 260, 270, 330, C.violet) +
    lemniscate(150, 58, 46, C.amber) +
    figure({ x: 150, y: 372, h: 270, color: C.cyan, trim: C.amber, head: 'circlet', left: [110, 336], right: [194, 104] }) +
    staff(194, 128, 194, 82, C.white) +
    `<path d="${chamfer(32, 372, 236, 70, 8)}" fill="#090d1a"/>` +
    lit(C.amber, 1.4, `<path d="${chamfer(32, 372, 236, 70, 8)}"/>`) +
    emblem('wands', 64, 404, 0.6) +
    emblem('cups', 116, 404, 0.62) +
    emblem('swords', 172, 400, 0.56) +
    emblem('pentacles', 228, 406, 0.72),

  // II The High Priestess: seated between the towers B and J, a moon at her feet
  () =>
    sky('night', 460) +
    stars(21, 34, 30, 300) +
    `<g opacity="0.35">${lit(C.violet, 0.8, Array.from({ length: 9 }, (_, i) => `<path d="M${70 + i * 20} 60 V380"/>`).join(''))}</g>` +
    pillar(58, 446, 300, 40, C.ink, 'B') +
    pillar(242, 446, 300, 40, C.cyan, 'J') +
    throne(150, 430, 250, C.violet) +
    figure({ x: 150, y: 430, h: 250, color: C.cyan, trim: C.white, pose: 'sit', head: 'veil', left: [124, 318], right: [178, 318] }) +
    `<path d="${chamfer(126, 300, 48, 30, 4)}" fill="#090d1a" stroke="${C.white}" stroke-width="1.2" filter="${glow()}"/><text x="150" y="320" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="10" font-weight="700" fill="${C.white}">TORA</text>` +
    moon(150, 446, 14, C.white),

  // III The Empress: crowned with twelve stars among glowing plants
  () =>
    sky('dusk', 460) +
    stars(31, 20, 30, 220) +
    sunDisc(150, 110, 54, C.amber, C.magenta) +
    (() => {
      let d = '';
      for (let i = 0; i < 16; i++) {
        const x = 30 + i * 16 + (i % 3) * 3;
        const h = 40 + ((i * 37) % 50);
        d += `M${x} 460 Q${x - 6} ${460 - h / 2} ${x + 2} ${460 - h}`;
      }
      return lit(C.green, 1, `<path d="${d}"/>`);
    })() +
    throne(150, 430, 260, C.magenta, C.amber) +
    figure({ x: 150, y: 430, h: 260, color: C.magenta, trim: C.amber, pose: 'sit', head: 'stars', left: [196, 330], right: [196, 236] }) +
    staff(196, 250, 196, 196, C.amber) +
    lit(C.amber, 1.6, `<circle cx="96" cy="372" r="18"/><path d="M96 390 V412 M86 402 H106"/>`),

  // IV The Emperor: on a ram-horned throne before sharp mountains, orb and sceptre
  () =>
    sky('dawn', 460) +
    mountains(330, 41, C.red, 150) +
    grid(330, C.red) +
    throne(150, 446, 280, C.red, C.amber) +
    lit(C.amber, 1.6, '<path d="M98 214 q-20 -6 -16 -26 q4 14 18 10 M202 214 q20 -6 16 -26 q-4 14 -18 10"/>') +
    figure({ x: 150, y: 446, h: 280, color: C.red, trim: C.amber, pose: 'sit', head: 'crown', cape: C.amber, left: [104, 322], right: [198, 262] }) +
    staff(198, 284, 198, 214, C.amber) +
    lit(C.amber, 1.4, '<circle cx="104" cy="312" r="10"/><path d="M104 302 V296 M100 299 H108"/>'),

  // V The Hierophant: triple crown and two crossed keys before two followers
  () =>
    sky('violet', 460) +
    pillar(40, 446, 330, 24, C.violet) +
    pillar(260, 446, 330, 24, C.violet) +
    throne(150, 400, 250, C.amber, C.white) +
    figure({ x: 150, y: 400, h: 250, color: C.amber, trim: C.white, pose: 'sit', head: 'triple', left: [112, 290], right: [196, 212] }) +
    lit(C.white, 1.6, '<path d="M196 230 V160 M184 176 H208 M186 190 H206 M188 204 H204"/>') +
    key(126, 420, -30, C.cyan) +
    key(174, 420, 30, C.cyan) +
    figure({ x: 76, y: 456, h: 120, color: C.cyan, trim: C.cyan, head: 'hood', left: [64, 410], right: [92, 400] }) +
    figure({ x: 224, y: 456, h: 120, color: C.magenta, trim: C.magenta, head: 'hood', left: [208, 400], right: [236, 410] }),

  // VI The Lovers: two figures beneath a winged figure of light and the sun
  () =>
    sky('dusk', 460) +
    sunDisc(150, 70, 30, C.white, C.amber) +
    rays(150, 70, 120, 24, C.amber, 0.35) +
    figure({ x: 150, y: 250, h: 150, color: C.amber, trim: C.white, head: 'halo', wings: C.amber, left: [112, 170], right: [188, 170] }) +
    mountains(372, 61, C.violet, 40) +
    grid(372, C.violet) +
    network(62, 6, 220, 290, 270, 360, C.green) +
    figure({ x: 84, y: 446, h: 200, color: C.cyan, trim: C.white, robe: false, left: [64, 360], right: [110, 330] }) +
    figure({ x: 216, y: 446, h: 200, color: C.magenta, trim: C.white, left: [190, 330], right: [238, 360] }),

  // VII The Chariot: a crowned driver in a hover car drawn by two sphinxes
  () =>
    sky('night', 460) +
    stars(71, 30, 30, 200) +
    skyline(300, 72, C.cyan, 90) +
    grid(300, C.cyan) +
    `<path d="${chamfer(80, 260, 140, 120, 10)}" fill="#090d1a"/>` +
    lit(C.cyan, 1.4, `<path d="${chamfer(80, 260, 140, 120, 10)}"/><path d="M80 300 H220"/>`) +
    lit(C.amber, 1.4, '<path d="M70 250 H230 M80 250 V180 M220 250 V180 M70 180 H230"/>') +
    `<g fill="${C.white}" filter="${glow()}">${[90, 120, 150, 180, 210].map((x) => `<circle cx="${x}" cy="186" r="1.6"/>`).join('')}</g>` +
    figure({ x: 150, y: 300, h: 150, color: C.amber, trim: C.white, head: 'crown', left: [112, 230], right: [196, 194] }) +
    staff(196, 218, 196, 168, C.white) +
    ring(150, 392, 74, 10, C.cyan) +
    beast('sphinx', 88, 446, 1.4, C.white, 1) +
    beast('sphinx', 212, 446, 1.4, C.violet, -1),

  // VIII Strength: calmly closing the lion's jaws, the infinity sign above
  () =>
    sky('dawn', 460) +
    mountains(320, 81, C.amber, 60) +
    grid(320, C.amber) +
    lemniscate(110, 102, 36, C.white) +
    figure({ x: 110, y: 446, h: 270, color: C.green, trim: C.white, head: 'circlet', left: [168, 322], right: [184, 344] }) +
    beast('lion', 196, 446, 1.9, C.amber, -1),

  // IX The Hermit: alone on a peak with a lantern holding a star
  () =>
    sky('void', 460) +
    stars(91, 40, 30, 420) +
    `<path d="M20 460 L60 380 L120 300 L190 330 L260 400 L280 460 Z" fill="#090d1a"/>` +
    lit(C.violet, 1.2, '<path d="M20 460 L60 380 L120 300 L190 330 L260 400 L280 460"/>') +
    figure({ x: 140, y: 312, h: 220, color: C.ink, trim: C.amber, head: 'hood', left: [100, 224], right: [186, 214] }) +
    staff(186, 214, 192, 316, C.ink, false) +
    lantern(98, 248, C.amber) +
    `<circle cx="98" cy="248" r="30" fill="${C.amber}" opacity="0.12"/>`,

  // X The Wheel of Fortune: a great turning wheel of circuits
  () => {
    let spokes = '';
    let marks = '';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      spokes += `M${n(150 + Math.cos(a) * 26)} ${n(220 + Math.sin(a) * 26)} L${n(150 + Math.cos(a) * 96)} ${n(220 + Math.sin(a) * 96)}`;
      marks += `<circle cx="${n(150 + Math.cos(a + 0.4) * 82)}" cy="${n(220 + Math.sin(a + 0.4) * 82)}" r="2.4"/>`;
    }
    return (
      sky('violet', 460) +
      stars(101, 30, 30, 440) +
      network(102, 12, 30, 340, 270, 440, C.violet) +
      lit(C.amber, 1.6, '<circle cx="150" cy="220" r="104"/><circle cx="150" cy="220" r="96"/>') +
      lit(C.cyan, 1.2, `<circle cx="150" cy="220" r="70"/><circle cx="150" cy="220" r="26"/><path d="${spokes}"/>`) +
      `<g fill="${C.white}" filter="${glow()}">${marks}</g>` +
      star(150, 220, 14, 8, C.amber, 0.4) +
      emblem('wands', 46, 58, 0.5) +
      emblem('cups', 254, 64, 0.55) +
      emblem('swords', 46, 400, 0.5) +
      emblem('pentacles', 254, 410, 0.7)
    );
  },

  // XI Justice: seated with an upright blade and balanced scales
  () =>
    sky('night', 460) +
    pillar(46, 446, 320, 30, C.violet) +
    pillar(254, 446, 320, 30, C.violet) +
    throne(150, 446, 270, C.amber, C.white) +
    figure({ x: 150, y: 446, h: 270, color: C.magenta, trim: C.amber, pose: 'sit', head: 'crown', left: [96, 284], right: [204, 266] }) +
    emblem('swords', 204, 208, 1.4) +
    scales(96, 270, C.amber),

  // XII The Hanged Man: hangs by one foot from a beam, calm, with a halo
  () =>
    sky('teal', 460) +
    stars(121, 30, 30, 440) +
    lit(C.green, 3, '<path d="M60 460 V80 M240 460 V80 M48 84 H252"/>') +
    lit(C.white, 1.4, '<path d="M150 84 V120"/>') +
    `<g transform="rotate(180 150 240)">${figure({ x: 150, y: 360, h: 230, color: C.cyan, trim: C.amber, robe: false, stride: 0, head: 'halo', left: [128, 250], right: [172, 250] })}</g>`,

  // XIII Death: a hooded rider of light carries a banner with a rose; the sun rises between two towers
  () =>
    sky('dusk', 460) +
    sunDisc(150, 290, 34, C.white, C.amber) +
    tower(90, 320, 30, 110, C.violet) +
    tower(210, 320, 30, 110, C.violet) +
    grid(320, C.violet) +
    beast('horse', 156, 440, 1.5, C.white, -1) +
    figure({ x: 164, y: 365, h: 150, color: C.ink, trim: C.white, pose: 'sit', head: 'skull', left: [118, 312], right: [196, 326] }) +
    banner(118, 210, C.white, rose(140, 228, C.white)) +
    figure({ x: 60, y: 456, h: 90, color: C.amber, trim: C.amber, pose: 'kneel', head: 'crown', left: [50, 420], right: [74, 410] }),

  // XIV Temperance: a winged figure pours light from one cup to another, one foot in the water
  () =>
    sky('dawn', 460) +
    mountains(320, 141, C.violet, 50) +
    sunDisc(236, 284, 18, C.white, C.amber) +
    `<rect x="20" y="340" width="260" height="120" fill="#04161e"/>` +
    waves(352, C.cyan, 6, 20, 140) +
    `<path d="M150 340 L230 460" stroke="${C.amber}" stroke-width="1" opacity="0.6"/>` +
    figure({ x: 150, y: 440, h: 300, color: C.white, trim: C.amber, head: 'halo', wings: C.violet, left: [112, 262], right: [190, 316] }) +
    emblem('cups', 112, 254, 0.7) +
    emblem('cups', 192, 316, 0.7) +
    lit(C.cyan, 1.2, '<path d="M118 264 Q160 270 186 300"/>'),

  // XV The Devil: horned figure on a pedestal; two small figures loosely chained
  () =>
    sky('storm', 460) +
    `<path d="${chamfer(100, 300, 100, 60, 6)}" fill="#090d1a"/>` +
    lit(C.red, 1.4, `<path d="${chamfer(100, 300, 100, 60, 6)}"/>`) +
    figure({ x: 150, y: 300, h: 220, color: C.red, trim: C.amber, head: 'horns', wings: C.red, left: [108, 210], right: [196, 120] }) +
    lit(C.amber, 1.2, `<path d="${poly(pentagram(150, 66, 18, true), true)}"/>`) +
    staff(108, 210, 96, 252, C.amber, false) +
    figure({ x: 86, y: 446, h: 120, color: C.cyan, trim: C.cyan, robe: false, head: 'horns', left: [70, 410], right: [104, 400] }) +
    figure({ x: 214, y: 446, h: 120, color: C.magenta, trim: C.magenta, robe: false, head: 'horns', left: [198, 400], right: [230, 410] }) +
    `<path d="M120 352 Q100 370 92 360 M180 352 Q200 370 208 360" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>`,

  // XVI The Tower: lightning strikes a tower; the crown falls; two figures fall
  () =>
    sky('storm', 460) +
    rain(161, 60, C.violet) +
    tower(150, 446, 80, 320, C.amber) +
    bolt(186, 24, 1.6) +
    lit(C.amber, 1.6, '<path d="M114 126 L104 96 L124 112 L138 88 L150 110 L164 90 L176 112 L194 98 L184 126"/>') +
    `<g transform="rotate(-50 70 230)">${figure({ x: 70, y: 280, h: 110, color: C.cyan, trim: C.cyan, robe: false, stride: 10, left: [50, 220], right: [92, 214] })}</g>` +
    `<g transform="rotate(130 232 300)">${figure({ x: 232, y: 360, h: 110, color: C.magenta, trim: C.magenta, head: 'crown', left: [214, 300], right: [252, 296] })}</g>` +
    fireLines(150, 140, 70, C.amber),

  // XVII The Star: kneeling, pouring two streams under one great star and seven small
  () =>
    sky('night', 460) +
    star(150, 92, 34, 8, C.white, 0.35) +
    [
      [60, 60],
      [240, 60],
      [46, 150],
      [254, 150],
      [96, 200],
      [204, 200],
      [150, 30],
    ]
      .map(([x, y]) => star(x, y, 9, 8, C.amber, 0.4))
      .join('') +
    `<rect x="20" y="360" width="260" height="100" fill="#04161e"/>` +
    waves(370, C.cyan, 5) +
    figure({ x: 150, y: 380, h: 220, color: C.cyan, trim: C.white, pose: 'kneel', left: [96, 300], right: [204, 300] }) +
    emblem('cups', 96, 294, 0.6, -30) +
    emblem('cups', 204, 294, 0.6, 30) +
    lit(C.cyan, 1.2, '<path d="M84 300 Q72 340 80 372 M216 300 Q236 340 226 380"/>'),

  // XVIII The Moon: a dog and a wolf howl between two towers; a crayfish leaves the pool
  () =>
    sky('night', 460) +
    stars(181, 30, 30, 260) +
    moon(156, 100, 44, C.ink) +
    tower(60, 360, 36, 150, C.violet) +
    tower(240, 360, 36, 150, C.violet) +
    grid(360, C.violet) +
    lit(C.amber, 1, '<path d="M150 360 Q130 400 150 440"/>') +
    beast('dog', 94, 420, 1.2, C.white, 1, true) +
    beast('dog', 206, 420, 1.2, C.violet, -1, true) +
    `<ellipse cx="150" cy="446" rx="70" ry="12" fill="#04161e" stroke="${C.cyan}" stroke-width="1" filter="${glow()}"/>` +
    crayfish(150, 436, 0.9),

  // XIX The Sun: a child rides a white horse before a wall and tall flowers of light
  () =>
    sky('dawn', 460) +
    rays(150, 120, 240, 32, C.amber, 0.4) +
    sunDisc(150, 120, 54, C.white, C.amber) +
    `<rect x="20" y="300" width="260" height="40" fill="#0b0f1e"/>` +
    lit(C.amber, 1.2, '<path d="M20 300 H280 M20 320 H280 M60 300 V320 M120 300 V320 M180 300 V320 M240 300 V320"/>') +
    [56, 96, 204, 244]
      .map((x) => lit(C.green, 1.2, `<path d="M${x} 300 V248"/>`) + star(x, 244, 8, 10, C.amber, 0.45))
      .join('') +
    grid(340, C.amber) +
    beast('horse', 150, 446, 1.4, C.white, 1) +
    figure({ x: 146, y: 384, h: 96, color: C.amber, trim: C.white, pose: 'sit', head: 'circlet', left: [116, 344], right: [176, 344] }),

  // XX Judgement: a winged figure sounds a trumpet; figures rise from their pods
  () =>
    sky('violet', 460) +
    stars(201, 24, 30, 160) +
    figure({ x: 150, y: 200, h: 140, color: C.white, trim: C.amber, head: 'halo', wings: C.cyan, left: [112, 140], right: [192, 112] }) +
    trumpet(150, 126, 210, 104, C.amber) +
    lit(C.white, 1.2, '<path d="M188 110 V60 H216 V82 H188"/><path d="M202 60 V82 M188 71 H216"/>') +
    `<rect x="20" y="380" width="260" height="80" fill="#04161e"/>` +
    waves(392, C.cyan, 4) +
    pod(70, 440, C.cyan) +
    pod(150, 446, C.cyan) +
    pod(230, 440, C.cyan) +
    figure({ x: 70, y: 420, h: 110, color: C.magenta, trim: C.white, left: [52, 330], right: [88, 330] }) +
    figure({ x: 150, y: 426, h: 120, color: C.amber, trim: C.white, left: [128, 326], right: [172, 326] }) +
    figure({ x: 230, y: 420, h: 110, color: C.green, trim: C.white, left: [212, 330], right: [248, 330] }),

  // XXI The World: a dancing figure inside an oval wreath of light, four emblems at the corners
  () =>
    sky('night', 460) +
    stars(211, 40, 30, 450) +
    lit(C.green, 2, '<ellipse cx="150" cy="240" rx="82" ry="148"/>') +
    `<ellipse cx="150" cy="240" rx="74" ry="140" fill="none" stroke="${C.green}" stroke-width="0.8" stroke-dasharray="4 4" opacity="0.8"/>` +
    lit(C.red, 1.6, '<path d="M150 88 l-6 -8 h12 Z M150 392 l-6 8 h12 Z"/>') +
    figure({ x: 150, y: 352, h: 230, color: C.magenta, trim: C.white, robe: false, stride: 14, left: [100, 196], right: [200, 268] }) +
    staff(98, 214, 104, 172, C.white, false) +
    staff(198, 284, 204, 250, C.white, false) +
    emblem('wands', 46, 62, 0.5) +
    emblem('cups', 254, 62, 0.55) +
    emblem('swords', 46, 404, 0.5) +
    emblem('pentacles', 254, 414, 0.7),
];

export const MAJOR_COUNT = MAJORS.length;

export function majors(): Record<string, string> {
  const out: Record<string, string> = {};
  MAJORS.forEach((scene, num) => {
    out[`major-${num}`] = card({ label: ROMAN[num], body: scene() });
  });
  return out;
}
