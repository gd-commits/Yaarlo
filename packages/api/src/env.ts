import { z } from 'zod';

/**
 * CLAUDE.md rule 2: the app may only ever see these three public values.
 * Anything that looks like a server secret is rejected at startup, so a misconfigured
 * build fails loudly instead of shipping a secret inside the APK.
 */

const SECRET_MARKERS = [/^sb_secret_/i, /service_role/i, /^sk_/i, /^rk_/i, /whsec_/i, /-----BEGIN/];

const notSecret = (label: string) =>
  z
    .string()
    .min(1, `${label} is missing`)
    .refine((v) => !SECRET_MARKERS.some((re) => re.test(v)), {
      message: `${label} looks like a server secret. Secrets must never be in the app.`,
    });

export const PublicEnvSchema = z
  .object({
    EXPO_PUBLIC_SUPABASE_URL: z
      .url()
      .refine(
        (u) =>
          u.startsWith('https://') || /^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2):/.test(u),
        { message: 'Supabase URL must use HTTPS outside local development.' },
      ),
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: notSecret('Supabase publishable key').refine(
      (v) => v.startsWith('sb_publishable_'),
      { message: 'Use the sb_publishable_ key, not a legacy or secret key.' },
    ),
    EXPO_PUBLIC_MAPS_KEY: notSecret('Maps key'),
  })
  .strict();

export type PublicEnv = z.infer<typeof PublicEnvSchema>;

/** Only the allowed keys are picked out, so stray variables can never leak through. */
export function parsePublicEnv(source: Record<string, string | undefined>): PublicEnv {
  const picked = {
    EXPO_PUBLIC_SUPABASE_URL: source.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: source.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    EXPO_PUBLIC_MAPS_KEY: source.EXPO_PUBLIC_MAPS_KEY,
  };
  const result = PublicEnvSchema.safeParse(picked);
  if (!result.success) {
    // Generic message only: never echo the values themselves.
    const fields = result.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Invalid app configuration: ${fields}`);
  }
  return result.data;
}
