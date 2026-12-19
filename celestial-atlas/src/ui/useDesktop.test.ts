import { describe, expect, it } from 'vitest';
import { desktopEligible } from './useDesktop';

const base = { native: false, wide: true, signedIn: true, hasProfile: true };

describe('desktopEligible', () => {
  it('applies to a signed-in member with a profile in a wide browser window', () => {
    expect(desktopEligible(base)).toBe(true);
  });
  it('never applies inside the installed app', () => {
    expect(desktopEligible({ ...base, native: true })).toBe(false);
  });
  it('needs a wide window', () => {
    expect(desktopEligible({ ...base, wide: false })).toBe(false);
  });
  it('needs a signed-in member with a birth profile', () => {
    expect(desktopEligible({ ...base, signedIn: false })).toBe(false);
    expect(desktopEligible({ ...base, hasProfile: false })).toBe(false);
  });
});
