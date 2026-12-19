// Tarot draw limits. Free: one draw in any 12 hours. Atlas+: ten draws in any 24 hours.
// The card of the day on Today is not a draw. With an account the server applies the same
// rule (public.atlas_claim_tarot_draw); this copy covers guests, builds without accounts and
// the moment the server cannot be reached.

const HOUR = 3_600_000;

export const TAROT_LIMITS = {
  free: { max: 1, windowMs: 12 * HOUR },
  plus: { max: 10, windowMs: 24 * HOUR },
} as const;

export interface DrawCheck {
  ok: boolean;
  /** Draws left in the window after this one (ok), or 0. */
  remaining: number;
  /** When the next draw becomes available, when the limit is reached. */
  nextAt: number | null;
}

/** Draw times (ms) kept: those inside the longest window. */
export function recentDraws(times: number[], now: number): number[] {
  return times.filter(t => Number.isFinite(t) && t > now - TAROT_LIMITS.plus.windowMs && t <= now + 60_000).sort((a, b) => a - b);
}

/** Whether one more draw is allowed at `now`, given earlier draw times. */
export function checkDraw(times: number[], now: number, premium: boolean): DrawCheck {
  const { max, windowMs } = premium ? TAROT_LIMITS.plus : TAROT_LIMITS.free;
  const inWindow = recentDraws(times, now).filter(t => t > now - windowMs);
  if (inWindow.length >= max) return { ok: false, remaining: 0, nextAt: inWindow[inWindow.length - max] + windowMs };
  return { ok: true, remaining: max - inWindow.length - 1, nextAt: null };
}
