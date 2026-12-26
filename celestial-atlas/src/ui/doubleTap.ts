/** Longest gap between two taps that still counts as a double tap, matching the usual desktop double-click time. */
export const DOUBLE_TAP_MS = 500;

/**
 * Returns a function to call on every tap with the time in milliseconds; it is true on the second of two quick taps.
 * Timed here because Safari on iPhone does not report a double tap as a double click.
 */
export function doubleTap(): (at: number) => boolean {
  let last = -Infinity;
  return (at) => {
    const second = at - last <= DOUBLE_TAP_MS;
    last = second ? -Infinity : at;
    return second;
  };
}
