// Shared drawing core for the Silver Age deck and its card back: number
// formatting, a deterministic random generator, and a per-card registry of
// <defs> entries (gradients, patterns, clip paths, reusable symbols).

export const W = 300;
export const H = 480;

/** Round to one decimal so the files stay small. */
export const n = (v: number): string => {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
};

/** Points as an SVG points list. */
export const pts = (list: readonly (readonly [number, number])[]): string =>
  list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');

/** A path through points; closed when `close` is true. */
export const poly = (list: readonly (readonly [number, number])[], close = false): string =>
  `M${list.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L')}${close ? ' Z' : ''}`;

/** A deterministic random generator, so every build draws the same cards. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

let defs = new Map<string, string>();

/** Register a <defs> entry once per card and return its url(). */
export function def(id: string, markup: string): string {
  if (!defs.has(id)) defs.set(id, markup);
  return `url(#${id})`;
}

export function linear(id: string, stops: readonly [number, string, number?][], vertical = true): string {
  const dir = vertical ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="0"';
  return def(
    id,
    `<linearGradient id="${id}" ${dir}>${stops
      .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`)
      .join('')}</linearGradient>`,
  );
}

export function radial(id: string, stops: readonly [number, string, number?][]): string {
  return def(
    id,
    `<radialGradient id="${id}">${stops
      .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`)
      .join('')}</radialGradient>`,
  );
}

/** Wrap a card's markup as a complete SVG document and reset the registry. */
export function svgDoc(body: string): string {
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${[
    ...defs.values(),
  ].join('')}</defs>${body}</svg>`;
  defs = new Map();
  return out
    .split('\n')
    .map((l) => l.trim())
    .join('');
}

/** Draw `half` and the same markup turned 180 degrees about the card centre. */
export const turned = (half: string): string => `${half}<g transform="rotate(180 ${W / 2} ${H / 2})">${half}</g>`;

/** Check a generated card before it is written. */
export function checkSvg(id: string, svg: string): void {
  if (!svg.startsWith('<svg') || svg.includes('NaN') || svg.includes('undefined')) {
    throw new Error(`Card ${id} has invalid markup.`);
  }
}
