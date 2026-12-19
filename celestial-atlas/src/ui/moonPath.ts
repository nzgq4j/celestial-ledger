// The lit part of a waxing Moon as an SVG path, shared by the Moon drawings.

/** The path of the lit part of a waxing Moon: `lit` from 0 (New) to 1 (Full). */
export function moonPath(cx: number, cy: number, r: number, lit: number): string {
  const rx = r * Math.abs(1 - 2 * lit);
  return `M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${rx} ${r} 0 0 ${lit < 0.5 ? 0 : 1} ${cx} ${cy - r} Z`;
}
