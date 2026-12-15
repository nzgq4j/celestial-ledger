import { afterEach, describe, expect, it, vi } from 'vitest';

const native = { on: false, plugin: false };
vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => native.on, isPluginAvailable: () => native.plugin },
  registerPlugin: () => ({}),
}));
vi.mock('@capacitor/app', () => ({ App: { getInfo: async () => ({ version: '1.2', build: '5' }) } }));

const { shareRoute } = await import('./share');
const file = { name: 'card.png' } as File;

afterEach(() => { vi.unstubAllGlobals(); native.on = false; native.plugin = false; });

describe('share route (the same order as Polar Lights)', () => {
  it('shares the image wherever the page can share files, in the app or not', () => {
    vi.stubGlobal('navigator', { share: vi.fn(), canShare: () => true });
    native.on = true;
    expect(shareRoute(file)).toBe('web_share');
  });

  it('uses the plugin only in app builds that have it, before text-only sharing', () => {
    vi.stubGlobal('navigator', { share: vi.fn(), canShare: () => false });
    native.on = true; native.plugin = true;
    expect(shareRoute(file)).toBe('plugin');
    native.plugin = false;
    expect(shareRoute(file)).toBe('text');
  });

  it('copies the link in an app web view with no share feature (build 5), never opening a browser', () => {
    vi.stubGlobal('navigator', {});
    native.on = true;
    expect(shareRoute(file)).toBe('clipboard');
    native.on = false;
    expect(shareRoute(file)).toBe('download');
  });
});
