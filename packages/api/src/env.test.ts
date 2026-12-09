import { describe, expect, it } from 'vitest';
import { parsePublicEnv } from './env';

const good = {
  EXPO_PUBLIC_SUPABASE_URL: 'https://abcd.supabase.co',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_abc123', // gitleaks:allow (fake test value)
  EXPO_PUBLIC_MAPS_KEY: 'AIzaRestrictedKey',
};

describe('parsePublicEnv', () => {
  it('accepts a valid public config', () => {
    expect(parsePublicEnv(good)).toEqual(good);
  });

  it('allows local http only for local development hosts', () => {
    expect(() =>
      parsePublicEnv({ ...good, EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' }),
    ).not.toThrow();
    expect(() =>
      parsePublicEnv({ ...good, EXPO_PUBLIC_SUPABASE_URL: 'http://evil.example.com' }),
    ).toThrow();
  });

  it.each(['sb_secret_abc', 'eyJ...service_role...', 'whsec_123'])(
    'rejects a secret (%s) used as the publishable key',
    (secret) => {
      expect(() =>
        parsePublicEnv({ ...good, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: secret }),
      ).toThrow();
    },
  );

  it('never includes the secret value in the error message', () => {
    try {
      parsePublicEnv({ ...good, EXPO_PUBLIC_MAPS_KEY: 'sb_secret_DO_NOT_LEAK' });
      expect.unreachable();
    } catch (e) {
      expect(String(e)).not.toContain('DO_NOT_LEAK');
    }
  });

  it('drops variables that are not on the allow-list', () => {
    const parsed = parsePublicEnv({ ...good, EXPO_PUBLIC_GEMINI_KEY: 'oops' });
    expect(Object.keys(parsed)).not.toContain('EXPO_PUBLIC_GEMINI_KEY');
  });

  it('rejects missing values', () => {
    expect(() => parsePublicEnv({})).toThrow();
  });
});
