# Yaarlo — Phased Build Plan

Status: **Approved 2026-12-09.** Phase 0 built (see README for local setup); Phase 1 next.
Source of truth for rules: `CLAUDE.md`. Where the earlier pasted research notes disagree with `CLAUDE.md`, `CLAUDE.md` wins
(pnpm not npm, gitleaks in CI, `react-native-libsodium` as the only crypto library).

Every phase below follows the same shape: **tables → RLS policies → functions → screens → tests → exit gate.**
A phase is not "done" until its exit gate passes in CI. Nothing ships to users without ending up behind a `feature_flags` row.

---

## Guiding principles

1. **Security is built first, not bolted on.** Keys, RLS and CI land before any feature screen.
2. **The server is treated as hostile to content.** Supabase stores ciphertext plus the minimum metadata needed to route it.
3. **Money maths is pure and tested.** `packages/core` has no I/O, so splits and balances are unit- and property-tested.
4. **"Bug-free" means guarded, not perfect.** No app has zero bugs. The goal is that bugs are caught by types, tests and CI before merge, and by Sentry (scrubbed of personal data) plus EAS Update after release.
5. **One feature per PR**, small and reviewable.

---

## Phase 0 — Foundations and threat model (no user features)

**Goal:** a repo where it is hard to do the wrong thing.

- Monorepo: pnpm workspaces with `apps/mobile`, `apps/web`, `packages/{core,crypto,api,ui}`, `supabase/`. Exact versions pinned, lockfile committed.
- TypeScript strict everywhere, ESLint, Prettier.
- Git guardrails:
  - Husky + lint-staged pre-commit: lint, typecheck changed files, **gitleaks** on staged changes.
  - `.gitignore` covering `.env*` (keep `.env.example` only), keystores, `google-services.json`, `*.p8`, `*.jks`.
  - Branch protection on `main`: PR required, all status checks required, no force push.
- GitHub Actions CI (all third-party actions **pinned to a commit SHA**, not `@main` or a moving tag):
  1. install with `pnpm install --frozen-lockfile`
  2. lint + `tsc --noEmit`
  3. unit tests (Jest/Vitest) for `core` and `crypto`
  4. Supabase local stack + pgTAP RLS tests
  5. gitleaks (full history)
  6. dependency audit (`pnpm audit --audit-level=high`) + Dependabot
  7. least-privilege `permissions:` block on every workflow
- Supabase: local dev with the CLI, migrations folder, first migration creates `feature_flags` (RLS on, read-only to authenticated users).
- Docs:
  - `docs/security/threat-model.md` (STRIDE per feature: who could attack, what they could see, what stops them)
  - `docs/store/data-safety.md` (Play Data safety notes, empty skeleton)
  - `docs/security/crypto-design.md` (see Phase 1)
- `packages/ui`: design tokens (obsidian `#0C0D0B`, lime `#C6F05A`, light card `#F3F3EF`, Outfit), light/dark, accessible contrast and touch targets.
- Expo app shell: Expo Router, New Architecture, Hermes, Sentry with a `beforeSend` scrubber that strips personal data.

**Exit gate:** a deliberately leaked fake key fails the pre-commit hook and CI; a table without RLS fails a CI check; the empty app builds for Android.

---

## Phase 1 — Identity, age gate and device keys

**Goal:** a person can sign up safely, their device holds their keys, and they can delete everything.

- **Auth:** Supabase Auth with Google sign-in and email OTP. No phone numbers (rule 7). Apple sign-in later through `adapters/auth`.
- **18+ gate** before account creation (rule 14), stored as a confirmation flag and timestamp only.
- **Device keys** (`packages/crypto`, libsodium only):
  - On first launch: X25519 key pair for encryption and Ed25519 key pair for signing.
  - Private keys stay in `expo-secure-store` (Android Keystore-backed). Never logged or sent.
  - Public keys published to `device_keys` (RLS: owner writes, group co-members read).
- **Key backup (decision needed):** optional recovery passphrase → Argon2id (`crypto_pwhash`) → encrypts a key bundle stored server-side. Without it, a lost phone means lost history.
- **Biometric lock** (`expo-local-authentication`) for app open and the settle screen.
- **Account deletion** in app and at `yaarlo.app/delete-account`: Edge Function removes rows, storage files, device keys and the auth user.
- Tables: `profiles`, `device_keys`, `key_backups`. All RLS + FORCE RLS + pgTAP allow/deny tests.
- Screens: welcome, age gate, sign-in, profile setup, optional backup passphrase, settings, delete account.

**Exit gate:** crypto test vectors and round-trip tests pass; pgTAP proves user A cannot read user B's profile or keys beyond what is allowed; full deletion verified by test.

---

## Phase 2 — Groups and end-to-end encrypted chat

**Goal:** private group chat the server cannot read.

- **Group key model (in `crypto-design.md`):**
  - Each group has a symmetric key (XChaCha20-Poly1305 via libsodium secretbox/AEAD).
  - The key is sealed to each member device's X25519 public key (`crypto_box_seal`) and stored in `group_key_envelopes`.
  - **Key rotation** when a member leaves or is removed, so they cannot read new messages.
  - Random nonces from libsodium (24-byte XChaCha nonces make reuse practically impossible); a test asserts no reuse.
  - Messages signed with the sender's Ed25519 key so the server cannot forge them.
- Invites: single-use, expiring invite tokens; links validated with zod (rule 12).
- Realtime: Supabase Realtime delivers ciphertext only.
- Push: generic text only, e.g. "New message in your group" (rule 13).
- Safety: report, block, hide for users and messages.
- Android: `FLAG_SECURE` on chat screens.
- Tables: `groups`, `group_members`, `group_key_envelopes`, `messages` (ciphertext, nonce, sender, timestamp), `reports`, `blocks`.
- UX: optimistic send, offline queue, encrypted local cache (MMKV with key from secure store), skeleton loaders, no spinners on cached screens.

**Exit gate:** pgTAP proves non-members get zero rows; an integration test shows the database only ever holds ciphertext; a removed member cannot decrypt post-removal messages; Maestro flow "create group → invite → chat" passes on Android.

---

## Phase 3 — Split money and settle up

**Goal:** the best bill-splitting experience, with amounts the server never sees.

- `packages/core`: equal, exact, percentage and shares splits; balances; debt simplification (minimise transfers). Integer paise only, never floats. Property-based tests (fast-check).
- Expense records encrypted with the group key before upload (rule 3). Balances computed on the device from decrypted records.
- Bill photos: encrypted on device, uploaded to private Storage bucket as ciphertext.
- Settle-up: builds a `upi://pay` link on the device and hands off to the person's UPI app. Yaarlo never touches money (rule 8). Settle screen uses `FLAG_SECURE` and optional biometric.
- Tables: `expenses` (ciphertext), `settlements` (ciphertext + status), Storage bucket policies.
- UX: add-expense in three taps, haptics, undo, conflict-safe offline edits.

**Exit gate:** 100% branch coverage on split and simplify logic; no amount, name or UPI ID appears in any column, log or Sentry event (automated check).

---

## Phase 4 — Plans on a map

- Foreground-only, approximate location; stored as a coarse area (e.g. a geohash cell), never precise GPS (rule 7).
- Maps behind `adapters/maps` with a restricted key (Android app + SHA-256 fingerprint restriction).
- Private plans encrypted like other group content. **Public plan pages** on `apps/web` are opt-in and show only what the creator publishes (decision needed: what fields are public).
- Report/block/hide for plans.

**Exit gate:** location permission requested only at the moment it's needed; denial path fully usable; RLS tests for private vs public plans.

---

## Phase 5 — Streaks

- Streak rules in `packages/core` (timezone-safe, tested across date boundaries).
- Streak photos encrypted on device.
- Server stores only the dates needed to count streaks, not content.

**Exit gate:** streak rule tests including DST/timezone edge cases; photo ciphertext only in Storage.

---

## Phase 6 — AI split (opt-in)

- Only the `ai-split` Edge Function calls Gemini, model from the `GEMINI_MODEL` secret, strict JSON schema output, no tools (rule 10).
- **Important trade-off:** reading a bill with AI means decrypting it on the device and sending it to the server and Google for that one request. This must be an explicit, per-use opt-in with clear wording, and listed in the privacy policy and Data safety form.
- Nothing from the prompt or response is stored or logged; output validated with zod before showing; the person always confirms the result.
- JWT check, zod input validation, per-user rate limit, generic errors.

**Exit gate:** malicious/garbage AI output is rejected by tests; rate limit tested.

---

## Phase 7 — Premium (digital goods)

- RevenueCat with Google Play Billing behind `adapters/payments`.
- Entitlements granted **only** by a webhook Edge Function that verifies the signature and uses idempotency keys (rule 9).
- Paywall screens that are honest and easy to dismiss.

**Exit gate:** replayed and forged webhook tests are rejected; entitlement cannot be set from the client (RLS test).

---

## Phase 8 — Hardening and Google Play launch

- Android: target API 36+, `allowBackup=false`, no cleartext traffic, R8 in release, `FLAG_SECURE` checked.
- Security review against OWASP MASVS: storage, crypto, auth, network, platform, code quality, resilience.
- Independent review of `packages/crypto` and RLS policies (strongly recommended before public launch).
- Accessibility pass (TalkBack, font scaling), performance pass (cold start, list FPS).
- `apps/web`: landing, legal pages, privacy policy, delete-account page, `assetlinks.json`.
- Play Console: Data safety form from `docs/store/data-safety.md`, content rating, closed testing track (check the current tester requirement for your account type), staged rollout.
- EAS Build + EAS Update channels (preview per PR, production) with signed updates.

**Exit gate:** MASVS checklist complete; closed test with zero crash-free-rate regressions; store review passed.

---

## Phase 9 — iOS

- Sign in with Apple, StoreKit, APNs through the existing adapters; no screen changes.
- Apple association file on `apps/web`, App Store privacy label, App Review notes.

---

## Owner decisions (recorded 2026-12-09)

1. **Accounts:** none exist yet. Owner creates GitHub, Supabase, Expo (EAS) and Google Play Console accounts with the owner's email. Passwords, email codes, CAPTCHAs, fees and identity checks are done by the owner. Phase 0 runs fully locally until then.
2. **Key backup:** optional recovery passphrase. Argon2id (`crypto_pwhash`, MODERATE limits) derives a key that encrypts the private-key bundle; the server stores only ciphertext and salt. Users are warned clearly that a forgotten passphrase cannot be recovered by Yaarlo.
3. **Devices:** one phone per account at launch. Signing in on a new phone replaces the old device key (restored from the backup passphrase if set) and revokes the old device. Multi-device is a later phase.
4. **Public plan pages (recommended default):** private unless the creator flips "Share publicly" per plan. Public page shows only title, date/time, coarse area name (no map pin, no coordinates), cover emoji/colour and attendee **count**. Never names, avatars, chat, costs or the exact place. Public links use an unguessable random slug and can be revoked at any time. Public plan text is published as plaintext on purpose; the app says so before sharing.
5. **Domain:** `yaarlo.app` not yet registered. Needed before Phase 1 (delete-account page, App Links).
