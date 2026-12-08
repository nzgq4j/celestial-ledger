// The Provençal card back. It is built from a top half and that half turned
// 180 degrees, so a back looks the same either way up and never shows
// whether a card will come out reversed.
import { C, card, def, lavenderSprig, n, star } from './lib.ts';

/** A ring of olive leaves with no gap, so it stays symmetric when turned. */
function leafRing(cx: number, cy: number, r: number, count = 32): string {
  let out = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const deg = (a * 180) / Math.PI;
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="7" ry="2.6" fill="${i % 2 ? C.olive : C.sage}" transform="rotate(${n(deg + 60)} ${n(x)} ${n(y)})"/>`;
  }
  return `<g><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${C.ochre}" stroke-width="1"/>${out}</g>`;
}

/** The central sun rosette: alternating long and short rays around a disc. */
function rosette(cx: number, cy: number): string {
  let rays = '';
  const count = 24;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const long = i % 2 === 0;
    const r1 = long ? 50 : 40;
    const w = long ? 0.11 : 0.08;
    const p = [
      [cx + Math.cos(a - w) * 24, cy + Math.sin(a - w) * 24],
      [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1],
      [cx + Math.cos(a + w) * 24, cy + Math.sin(a + w) * 24],
    ];
    rays += `<polygon points="${p.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" fill="${long ? C.ochre : C.sun}"/>`;
  }
  return `<g>
<circle cx="${n(cx)}" cy="${n(cy)}" r="64" fill="${C.linen}" stroke="${C.ochreDeep}" stroke-width="1.6"/>
<circle cx="${n(cx)}" cy="${n(cy)}" r="58" fill="none" stroke="${C.lavender}" stroke-width="0.8" stroke-dasharray="2 3"/>
${rays}
<circle cx="${n(cx)}" cy="${n(cy)}" r="25" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="1.2"/>
<circle cx="${n(cx)}" cy="${n(cy)}" r="18" fill="none" stroke="${C.ochreDeep}" stroke-width="0.8"/>
${star(cx, cy, 13, 8, C.terracotta, 0.45)}
<circle cx="${n(cx)}" cy="${n(cy)}" r="3.2" fill="${C.linen}"/>
</g>`;
}

/** The upper half: a tied lavender bunch, corner stars and a scalloped edge. */
function upperHalf(): string {
  let sprigs = '';
  const leans = [-34, -22, -10, 0, 10, 22, 34];
  leans.forEach((lean, i) => {
    sprigs += lavenderSprig(150, 156, 66 + (i === 3 ? 18 : 12 - Math.abs(i - 3) * 3), lean);
  });
  const bow = `<g fill="${C.terracotta}" stroke="#8e3f27" stroke-width="0.7">
<path d="M150 146 C140 138 132 142 134 148 C136 153 144 151 150 146 Z"/>
<path d="M150 146 C160 138 168 142 166 148 C164 153 156 151 150 146 Z"/>
<path d="M148 147 L142 160 L146 158 L148 162 Z"/><path d="M152 147 L158 160 L154 158 L152 162 Z"/>
<circle cx="150" cy="146" r="2.6"/></g>`;
  let scallops = '';
  for (let x = 44; x <= 256; x += 12) scallops += `<circle cx="${x}" cy="42" r="2" fill="${C.ochre}"/>`;
  return `<g>
${sprigs}${bow}
${star(52, 64, 11, 8, C.sun, 0.42)}${star(248, 64, 11, 8, C.sun, 0.42)}
${star(92, 104, 4.5, 8, C.sunPale, 0.45)}${star(208, 104, 4.5, 8, C.sunPale, 0.45)}
${scallops}
</g>`;
}

export function back(): string {
  const lattice = def(
    'boutis',
    `<pattern id="boutis" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45 150 240)">
<rect width="20" height="20" fill="${C.blue}"/>
<path d="M0 0 H20 M0 0 V20" stroke="${C.blueMid}" stroke-width="0.8"/>
<circle cx="10" cy="10" r="1.2" fill="${C.lavenderPale}" opacity="0.7"/>
</pattern>`,
  );
  const half = upperHalf();
  const body = `<rect x="20" y="20" width="260" height="440" fill="${lattice}"/>
<rect x="30" y="30" width="240" height="420" rx="6" fill="none" stroke="${C.ochre}" stroke-width="1.4"/>
<rect x="34" y="34" width="232" height="412" rx="4" fill="none" stroke="${C.ochre}" stroke-width="0.6"/>
${half}
<g transform="rotate(180 150 240)">${half}</g>
${leafRing(150, 240, 76)}
${rosette(150, 240)}`;
  return card({ label: '', body });
}
