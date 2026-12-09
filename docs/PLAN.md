# Yaarlo — Phased Build Plan (v2)

Status: **v2 draft, 2026-12-10, awaiting owner approval.** Phase 0 is done and on GitHub with CI green.
v2 folds in the "Encrypted Hangout Loop" product direction and adds items v1 missed.
Source of truth for rules: `CLAUDE.md`. If anything here conflicts with `CLAUDE.md`, `CLAUDE.md` wins.

---

## 1. Product idea in one line

**Yaarlo is one private room per friend group where you chat, plan, split and settle — and the server can't read any of it.**
Most groups juggle WhatsApp (talk), Google Maps (where), and Splitwise + UPI (money). Yaarlo puts the whole loop in one room,
and turns its privacy architecture into something you can _see and feel_ instead of a hidden technical detail.

**Design language: "Obsidian & Vault"**

- Obsidian canvas `#0C0D0B`, Warm Stone money cards `#F3F3EF` with ink `#0C0D0B`, Electric Lime `#C6F05A` for active states, positive balances and primary actions.
- Glass navigation bars (`rgba(12,13,11,0.72)` + blur + 1px hairline), matte money cards, no drop shadows on cards (glow is reserved for live/active state).
- Outfit for all text, with **tabular numbers** for every amount so ₹ columns line up.
- Tone: precise like a Swiss fintech app, warm like a late-night friend group. Fast, tactile, uncluttered, unmistakably private.

## 2. How every phase is run (the "no mistakes" procedure)

Every feature, in this order. A step is not skipped because a feature is small.

1. **Plan:** in a short PR description list the tables, RLS policies, functions, screens, tests, flags and data-safety impact.
2. **Branch:** `feat/<phase>-<feature>` from latest `main`. One feature per PR.
3. **Database first:** migration + pgTAP allow/deny tests. Applied to the **staging** Supabase project only.
4. **Logic second:** `packages/core` / `packages/crypto` with unit tests (and test vectors for crypto).
5. **Screens third:** behind a `feature_flags` row (off by default).
6. **Verify:** lint, typecheck, unit, RLS, gitleaks, audit all green in CI; manual run on a real Android phone.
7. **Review + merge:** owner reviews the PR and merges. Migration then applied to **production** Supabase.
8. **Ship dark, then switch on:** flag turned on for testers first, then everyone.

Every phase ends with an **exit gate** — the checks below that must pass before the next phase starts.

Note: the `feature_flags` descriptions applied in Phase 0 use v1 phase numbers. The first Phase 2 migration updates
them to v2 numbers (through a migration, never by hand).

---

## Phase 0 — Foundations ✅ DONE (2026-12-10)

Monorepo, strict TypeScript, security lint rules, gitleaks hook, CI (lint/typecheck/unit/pgTAP/gitleaks/audit/dependency review)
with SHA-pinned actions, Dependabot, ruleset on `main`, `feature_flags` table live on Supabase, threat model and crypto design docs.

---

## Phase 1 — Design system and flagship prototype (NEW in v2)

**Goal:** decide exactly how Yaarlo looks, moves and feels _before_ building real screens, so screens are built once.

- **Design tokens** in `packages/ui`: colours above, glass/hairline/matte surfaces, spacing, radii, type scale, motion springs, haptic patterns. Contrast-tested (already in CI).
- **₹ glyph fix:** Outfit has tabular digits but **no ₹ (U+20B9) glyph** (checked in the font file). Add a small matching fallback font for the rupee sign so amounts don't mix fonts.
- **Component library:** `MoneyCard` (Warm Stone), `SplitChip`, `AvatarRing`, `GlassBar`, `BalanceRibbon`, `VaultBadge`, `SlideToConfirm`, `BottomSheet`, `NumericKeypad`, `Toast`, empty and error states.
- **Flagship prototype — 4 screens** (clickable, not wired to data):
  1. **Hangout Room:** glass header (group name, avatars, "E2EE" vault shield), collapsible Warm Stone balance ribbon ("You get back ₹1,850"), chat stream with inline expense cards.
  2. **3-tap split sheet:** big keypad, Equal • Exact • % • Shares tabs, lime avatar rings, "Scan receipt with AI (opt-in)" pill.
  3. **Neighbourhood map:** dark vector map, soft lime area auras (no pins), floating glass plan cards.
  4. **Settle-up vault:** biometric lock, "1 transfer settles 4 bills: Pay Rohan ₹850", slide-to-open-UPI.
- **Motion spec:** Key-forge (Phase 2), vault shutter, balance ribbon, card drop-in, slide-to-confirm. Every animation respects Android "Remove animations" (reduce motion).
- **Accessibility baseline:** TalkBack labels, 48dp targets, font scaling to 200%, colour never the only signal.
- **Performance budget:** cold start < 2s and 60 fps scrolling on a mid-range Android phone (~₹15k class). Blur effects fall back to solid surfaces on low-end devices.

**Exit gate:** owner signs off the prototype; tokens and components have tests and a gallery screen in the dev build.

---

## Phase 2 — Identity, keys and accounts

**Goal:** safe sign-up, keys that never leave the phone, and full deletion.

- **Environments (NEW):** a separate **staging** Supabase project for development and testing; the current project becomes **production**. No test data in production, ever.
- **Email delivery (NEW):** custom SMTP for OTP emails (Supabase's built-in mailer is heavily rate-limited and not for production). Production auth settings hardened in the dashboard: email confirmation on, 10-minute OTPs, rate limits, leaked-password protection if passwords are ever enabled.
- **Sign-in:** Google and email OTP through `adapters/auth`. No phone numbers (rule 7). Apple added in Phase 10.
- **18+ gate** before account creation (rule 14).
- **Device keys:** X25519 + Ed25519 generated on the phone, private keys in `expo-secure-store` only (see `docs/security/crypto-design.md`).
- **Key-forge moment (UX):** while keys are generated, a ~1.2s geometric wave locks into the person's avatar ring. The ring pattern is **derived from their public-key fingerprint**, so it doubles as a visual safety code friends can compare in person.
- **Optional recovery passphrase** (Argon2id); one phone per account; signing in on a new phone revokes the old device.
- **Biometric app lock** (`expo-local-authentication`), framed as the vault shutter.
- **Account deletion** in-app **and** on the web — so `apps/web` (Next.js on Vercel) starts here with: delete-account page, privacy policy, terms, `assetlinks.json`. (Moved up from v1 Phase 8: Google Play requires the web deletion page.)
- **Sentry** wired with the personal-data scrubber (rule 6).
- Tables: `profiles`, `device_keys`, `key_backups` (+ RLS + pgTAP).

**Exit gate:** crypto test vectors and round-trips pass; RLS deny tests pass; deletion removes rows, storage, keys and the auth user (tested); first EAS development build installs on a real phone.

---

## Phase 3 — Groups and the encrypted Hangout Room (chat)

**Goal:** private group chat the server cannot read, which becomes the home of every other feature.

- Group key model from `crypto-design.md`: sealed per member, rotated when anyone leaves, every message signed.
- **Invites by link or QR only** (single-use, expiring). No contact upload (rule 7).
- Realtime ciphertext delivery, offline queue, encrypted local cache, optimistic send.
- **Generic push** ("New activity in your group") — never content, amounts or names (rule 13).
- **Report / block / hide** for users and messages; **moderation queue** for reports (NEW: a minimal admin view so reports are actually reviewed — needed for Play's user-generated content policy).
- `FLAG_SECURE` on chat screens, shown to users as the vault shutter, not a blank screen.
- **Chat composer is built to host money from day one:** a ₹ pill and `/split` command slot (wired up in Phase 4).
- Tables: `groups`, `group_members`, `group_key_envelopes`, `messages`, `reports`, `blocks`.

**Exit gate:** non-members get zero rows; DB holds ciphertext only (integration test); removed members can't read new messages; Maestro test "create group → invite → chat" passes.

---

## Phase 4 — Money inside the chat (split + settle)

**Goal:** splitting a bill feels like sending a message — three taps, no "accounting homework" tab.

- **Split logic** in `packages/core`: Equal, Exact, %, Shares, **item claims** (each member taps the items they had), integer paise only, debt simplification to the fewest transfers. Property-tested.
- **3-tap split:** ₹ pill or `/split 1200 dinner` in the composer opens the split sheet; result drops into the chat as a **Warm Stone expense card** with tappable member chips.
- Expense records are separate encrypted records (rule 3); the chat card just references them, so editing an expense updates the card.
- **Balance ribbon** at the top of the room ("Overall, you are owed ₹390"), computed **on the phone** from decrypted records, with a small **"Calculated on your phone"** vault badge when it recalculates — privacy you can see.
- **Swipe-to-split:** swipe a bill photo in chat → split sheet opens with that photo attached (photo stays encrypted).
- **Settle-up vault:** biometric check → simplified summary ("1 transfer settles 4 bills: Pay Rohan ₹850") → **slide to open UPI app** with a `upi://pay` link built on the phone (rule 8).
- **Honest payment states:** Yaarlo cannot see whether a UPI payment happened. After the UPI app returns, the state is **"Marked paid — waiting for Rohan to confirm"**; it becomes "Settled" only when the receiver confirms.
- `FLAG_SECURE` on settle screens.
- Tables: `expenses`, `settlements` (ciphertext + status) + Storage policies for encrypted bill photos.

**Exit gate:** 100% branch coverage on split and simplify logic; automated check that no amount, name or UPI ID appears in any column, log or Sentry event.

---

## Phase 5 — Plans and the Neighbourhood map

**Goal:** pick where to meet without anyone being tracked.

- **Plan auras:** each plan shows as a soft lime area glow over a coarse neighbourhood cell (e.g. "Koramangala"), never a pin or exact address unless the group chooses to share the venue inside the encrypted chat.
- Floating glass plan cards ("Friday ramen • Koramangala • 4 going"), RSVP, reminders.
- **Public plan pages** (opt-in per plan): title, date, area name, emoji/colour, attendee count only; unguessable revocable link (decision recorded in v1).
- Location: foreground-only, approximate, stored as a coarse cell (rule 7). Maps behind `adapters/maps` with a restricted key.
- ⚠️ **Friends' live "radar" presence is NOT included.** The source idea shows friends as pulsing auras; that is location sharing even when coarse, which conflicts with rule 7's intent and adds store-policy and privacy risk. See open decision D1.

**Exit gate:** location asked only when needed and app fully usable if denied; RLS tests for private vs public plans.

---

## Phase 6 — Streaks

- Streak rules in `packages/core` (timezone-safe).
- **Ambient flame ring:** a lime ring builds around the group icon as hangout days stack up, instead of nagging notifications.
- Streak photos encrypted on the phone; server stores only the dates needed to count.

**Exit gate:** streak tests across timezones and date boundaries; photos stored as ciphertext only.

---

## Phase 7 — AI receipt scan (opt-in)

- **"Unseal for AI" switch:** a physical-feeling toggle that shows the receipt being unsealed for this one scan. Off by default, asked **every time**.
- Only `ai-split` calls Gemini (rule 10): strict JSON schema, no tools, nothing stored or logged by Yaarlo, output validated, person confirms the result.
- ⚠️ **Wording must be true.** The source idea suggests a "Zero server retention" badge. Yaarlo can promise that **Yaarlo** stores nothing; what Google keeps depends on the Gemini API terms in force at launch. The badge will say "Yaarlo keeps nothing" and link to a plain explanation, unless the Gemini terms verifiably support a stronger claim.

**Exit gate:** garbage/hostile AI output rejected by tests; rate limit tested; privacy policy and Data safety updated.

---

## Phase 8 — Premium

RevenueCat + Google Play Billing behind `adapters/payments`; entitlements only from signature-verified, idempotent webhooks (rule 9); honest, easy-to-dismiss paywall.

**Exit gate:** forged and replayed webhooks rejected; client cannot grant itself premium (RLS test).

---

## Phase 9 — Hardening, compliance and Google Play launch

- Android release settings verified (API 36+, no backups, no cleartext, R8, `FLAG_SECURE`).
- OWASP MASVS review; independent review of `packages/crypto` and RLS before public launch.
- **India's Digital Personal Data Protection (DPDP) Act (NEW):** consent notices, data-principal rights (access, correction, erasure), grievance contact, breach response plan. Check the rules in force at launch with a lawyer.
- **Backups and recovery (NEW):** Supabase point-in-time recovery on the production project; restore drill done once.
- **Abuse limits (NEW):** per-user rate limits on invites, messages and reports.
- **Store assets:** listing, screenshots from the Phase 1 design, Data safety form from `docs/store/data-safety.md`, content rating, closed testing track, staged rollout.
- Privacy-respecting product analytics decision (see D3).

**Exit gate:** MASVS checklist complete; closed test with stable crash-free rate; Play review passed.

---

## Phase 10 — iOS

Sign in with Apple, StoreKit, APNs through the existing adapters; Apple association file on `apps/web`; App Store privacy label.

---

## 3. What v2 changed from v1

| Change                                                    | Why                                                    |
| --------------------------------------------------------- | ------------------------------------------------------ |
| New Phase 1: design system + 4-screen flagship prototype  | Build screens once, with the "Obsidian & Vault" look   |
| Money moved **into** the chat (₹ pill, `/split`, cards)   | Removes the separate "expenses" tab and extra taps     |
| Key-forge ring derived from the public-key fingerprint    | Trust moment + a real visual safety code               |
| "Calculated on your phone" vault badge                    | Makes on-device privacy visible                        |
| Honest "waiting to confirm" UPI states                    | Yaarlo can't see UPI payments; never fake "Paid"       |
| Plan auras instead of pins; friend radar held back        | Keeps rule 7 (no tracking)                             |
| "Yaarlo keeps nothing" instead of "zero server retention" | Only claim what is verifiably true                     |
| Staging vs production Supabase projects                   | Never develop or test on real users' data              |
| Custom SMTP for OTP emails                                | Built-in mailer is rate-limited and not for production |
| Web deletion page moved to Phase 2                        | Google Play requirement                                |
| Moderation queue                                          | Reports must be reviewed, not just collected           |
| ₹ glyph fallback font                                     | Outfit has no rupee sign                               |
| DPDP Act, backups/PITR, abuse limits, performance budget  | Launch readiness items missing from v1                 |

## 4. Open decisions for the owner

- **D1 — Friend radar:** leave out (recommended), or add later as opt-in, per-group, time-limited (e.g. "share my area for 2 hours"), foreground-only, encrypted, coarse area?
- **D2 — Staging project:** create a second free Supabase project named `yaarlo-staging` (recommended).
- **D3 — Analytics:** none at launch (recommended), or privacy-preserving counts only with no personal data?
- **D4 — GitHub environment name** holding `EXPO_TOKEN` ("E" or renamed, e.g. "eas").
- **D5 — Prototype tool:** build the Phase 1 prototype here as a design artifact (recommended), or in Figma.

## 5. Owner decisions recorded (2026-12-09)

1. Accounts are owned by the owner; Claude never handles passwords, codes, CAPTCHAs, fees or identity checks.
2. Optional recovery passphrase (Argon2id); forgotten passphrase cannot be recovered by Yaarlo.
3. One phone per account at launch.
4. Public plan pages are opt-in per plan and show only title, date/time, coarse area name, emoji/colour and attendee count.
5. Project account email: gd@smsolutions.net.in. Repo `gd-commits/Yaarlo` is public, with `main` protected by a ruleset.
