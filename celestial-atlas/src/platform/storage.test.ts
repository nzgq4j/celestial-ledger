import { describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/preferences', () => ({ Preferences: { get: vi.fn(), set: vi.fn(), remove: vi.fn(), clear: vi.fn() } }));

import { KEYS, PERSONAL_KEYS, deviceDataAllowed } from './storage';

describe('deviceDataAllowed', () => {
  it('keeps device data in builds without accounts', () => {
    expect(deviceDataAllowed(false, null, null)).toBe(true);
  });
  it('drops device data when no one is signed in', () => {
    expect(deviceDataAllowed(true, null, null)).toBe(false);
    expect(deviceDataAllowed(true, null, 'user-a')).toBe(false);
  });
  it('drops device data that belongs to no account or another account', () => {
    expect(deviceDataAllowed(true, 'user-a', null)).toBe(false);
    expect(deviceDataAllowed(true, 'user-a', 'user-b')).toBe(false);
  });
  it('keeps device data owned by the signed-in account', () => {
    expect(deviceDataAllowed(true, 'user-a', 'user-a')).toBe(true);
  });
});

describe('PERSONAL_KEYS', () => {
  it('includes intentions, so they leave the device on sign-out', () => {
    expect(PERSONAL_KEYS).toContain(KEYS.intentions);
  });
  it('includes the Day Chart city', () => {
    expect(PERSONAL_KEYS).toContain(KEYS.dayPlace);
  });
});
