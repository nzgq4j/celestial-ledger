import { describe, expect, it } from 'vitest';
import { describeProblem, nativeProblem } from './account';

describe('Google sign-in problems', () => {
  it('reads the error the plugin forwards (version code 6 on)', () => {
    const p = nativeProblem({
      code: 'CANCELED', message: 'Sign-in was cancelled',
      data: { type: 'android.credentials.GetCredentialException.TYPE_USER_CANCELED', detail: '[16] Account reauth failed.' },
    });
    expect(p).toEqual({ stage: 'native', code: 'CANCELED', type: 'android.credentials.GetCredentialException.TYPE_USER_CANCELED', detail: '[16] Account reauth failed.' });
    expect(describeProblem(p)).toBe('CANCELED · TYPE_USER_CANCELED · [16] Account reauth failed.');
  });

  it('falls back to the code and message from older app builds', () => {
    const p = nativeProblem({ code: 'NO_ACCOUNT', message: 'No Google account is available' });
    expect(describeProblem(p)).toBe('NO_ACCOUNT · No Google account is available');
  });

  it('copes with errors that are not plugin rejections', () => {
    expect(nativeProblem(new Error('boom')).code).toBe('UNKNOWN');
    expect(nativeProblem(undefined).code).toBe('UNKNOWN');
  });
});
