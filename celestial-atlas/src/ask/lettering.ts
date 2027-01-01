// Sets an answer as large as the die's triangle allows. Used by the app and, with estimated
// letter widths, by the share card rendered on the server.

/** The lettering is laid out on a square this many units wide; the triangle's corners touch its inscribed circle. */
export const FACE = 1024;
const R = FACE / 2;
/** Share of the face that lettering may use. */
const INNER = 0.84;
export const TRACKING = 0.02;

export interface Lettering { size: number; lines: { text: string; y: number }[] }

/** `measure` gives a line's width at 1 unit of type size, without tracking. */
export function setLettering(words: string, measure: (line: string) => number): Lettering {
  const w = words.split(' ');
  let best: Lettering = { size: 0, lines: [] };
  for (let m = 0; m < 1 << (w.length - 1); m++) {
    const rows = [[w[0]]];
    for (let i = 1; i < w.length; i++) { if ((m >> (i - 1)) & 1) rows.push([w[i]]); else rows[rows.length - 1].push(w[i]); }
    const lines = rows.map(r => r.join(' '));
    if (lines.length > 5) continue;
    const wide = lines.map(s => measure(s) + TRACKING * s.length);
    sizes: for (let size = 250; size > 40 && size > best.size; size -= 3) {
      const lead = size * 0.86, cap = size * 0.63, height = lead * (lines.length - 1) + cap;
      const low = R * (1 + 0.5 * INNER) - R * 0.055;
      for (let up = 0; up < 220; up += 14) {
        // The point of the triangle is at the top: every line must clear the sloping sides.
        const first = low - up - height;
        if (lines.every((_, i) => (wide[i] * size) / 2 <= (first + i * lead - (R - R * INNER)) / Math.sqrt(3))) {
          best = { size, lines: lines.map((text, i) => ({ text, y: first + cap + i * lead })) };
          break sizes;
        }
      }
    }
  }
  return best;
}
