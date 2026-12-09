# CLAUDE.md — Yaarlo

Yaarlo is a group app for friends: split money, end-to-end encrypted group chat, plans on a map, and streaks.
Android ships first on Google Play; iOS follows on the App Store from the same code.

Read this file at the start of every session. If a request conflicts with a rule below, stop and ask.

## Stack

- `apps/mobile`: Expo (latest stable SDK, New Architecture), Expo Router, TypeScript strict, Hermes.
- `apps/web`: Next.js on Vercel. It holds the landing page, public plan pages, OG images, legal pages, account deletion, `/.well-known/assetlinks.json` and the Apple association file.
- `packages/core`: pure TypeScript domain logic (splits, balances, debt simplification, streak rules). No I/O.
- `packages/crypto`: all encryption, built only on `react-native-libsodium`.
- `packages/api`: typed Supabase client plus the zod schemas shared with Edge Functions.
- `packages/ui`: design tokens and shared components (glow theme: obsidian `#0C0D0B`, lime `#C6F05A`, light card `#F3F3EF`, Outfit font).
- `supabase/`: SQL migrations, Edge Functions (Deno) and pgTAP tests.
- Package manager: pnpm workspaces. Exact versions are pinned and the lockfile is committed.

## Security rules (never break these)

1. **Row Level Security everywhere.** Every new table gets `ENABLE` and `FORCE ROW LEVEL SECURITY` in the same migration, plus pgTAP tests for both allowed and denied access. A table without a policy is denied by default.
2. **No secrets in client code.** The only public env vars are `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and the restricted Maps key. `sb_secret_*`, the Gemini key, the RevenueCat and Razorpay secrets and webhook secrets live only in Supabase or Vercel server secrets.
3. **Encrypt private content on the device.** Message text, bill photos, expense records and streak photos are encrypted in `packages/crypto` before upload. Never add a column that stores private content in plaintext.
4. **Use only the crypto package for crypto.** Do not import another crypto library, write your own algorithm, or reuse a nonce. Every crypto change needs test vectors and round-trip tests.
5. **Keep keys and tokens in secure storage.** They live in `expo-secure-store` only. Never put them in AsyncStorage, logs, analytics, crash reports or URLs.
6. **Log no personal data.** Logs, Sentry and analytics must never contain message content, amounts, names, emails, UPI IDs or locations.
7. **Collect as little as possible.** Use approximate, foreground-only location stored as a coarse area. Do not upload contacts, collect phone numbers or keep precise GPS.
8. **Yaarlo never handles money.** Settle-up builds a `upi://pay` link on the device. Digital goods go through RevenueCat (Google Play Billing, later StoreKit). Entitlements are granted only by verified webhooks.
9. **Lock down Edge Functions.** Every function verifies the JWT, validates input with zod, applies a per-user rate limit and returns generic errors. Webhook functions verify the HMAC signature and use idempotency keys.
10. **Treat AI output as untrusted.** Only `ai-split` calls Gemini. It uses the model from the `GEMINI_MODEL` secret, a strict JSON schema output and no tools. It stores and logs nothing from the prompt or response, and the result is validated before use.
11. **Write deliberate SECURITY DEFINER functions.** Set `search_path = ''`, check `auth.uid()` first, and revoke execute from `anon` and `public`.
12. **Validate deep links.** Parse every route parameter with zod, and never navigate to or fetch a URL taken from a link.
13. **Keep notifications generic.** Push text never includes message content, amounts or names of other people's plans.
14. **Enforce 18+.** The age confirmation gates sign-up. Do not build anything aimed at minors.

## Store compliance (Android now, iOS later)

- Target Android API level 36 or higher. Set `allowBackup=false` and allow no cleartext traffic. Use R8 in release builds and `FLAG_SECURE` on chat and settle screens.
- Account deletion must work in the app and at `yaarlo.app/delete-account`. It removes rows, storage files, device keys and the auth user.
- Report, block and hide must exist for every user, plan and message (both stores' user-generated content rules).
- Keep platform code behind adapters (`apps/mobile/src/adapters/{auth,payments,push,maps}`). iOS adds Sign in with Apple and StoreKit through these adapters without changing screens.
- Any change to collected data must also update the privacy policy, the Play Data safety notes in `docs/store/data-safety.md` and (later) the App Store privacy label.

## How to work

- Start every feature in plan mode. List the tables, policies, functions, screens and tests before writing code.
- Make small PRs, one feature each. CI must pass lint, typecheck, unit tests, RLS tests, gitleaks and a dependency audit.
- Change the database only through migrations. Never edit the production schema by hand.
- Put feature flags in the `feature_flags` table so new features can ship dark.
- When unsure whether something leaks data or breaks a store rule, stop and ask.
