import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { GOOGLE_WEB_CLIENT_ID, makeNonce } from './account';

describe('Google sign-in nonce', () => {
  it('gives Google the SHA-256 hex digest of the nonce sent to Supabase', async () => {
    const { raw, hashed } = await makeNonce();
    expect(raw).toMatch(/^[0-9a-f]{64}$/);
    expect(hashed).toBe(createHash('sha256').update(raw).digest('hex'));
  });

  it('makes a new nonce every time', async () => {
    const [a, b] = await Promise.all([makeNonce(), makeNonce()]);
    expect(a.raw).not.toBe(b.raw);
  });

  it('uses a Google web client ID', () => {
    expect(GOOGLE_WEB_CLIENT_ID).toMatch(/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/);
  });
});
