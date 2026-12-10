# Yaarlo — Production Plan (v3, frozen)

Status: **v3 frozen by owner, 2026-12-10.** Changes after this need an owner-approved PR.
Source of truth for rules: `CLAUDE.md`. If anything here conflicts with `CLAUDE.md`, `CLAUDE.md` wins.

---

## 1. Strategy

**One line:** _Yaarlo — plan the trip, split everything, never chase a friend again._

**Who it is for first:** friend groups aged roughly 20–35 in Indian metros, for short trips and nights out.

**Why now (from research, 2026-12-10):**

- Splitwise limits free users to a few expenses a day with a wait timer; reviews show active users looking for an alternative. Trips are where this hurts most.
- NPCI ended UPI person-to-person "collect" requests on 1 Oct 2025, removing the easy way to ask friends for money. Chasing friends is manual and awkward again.
- Group trips by Indian Gen Z are growing fast, and planning them in group chats is chaotic.
- Bill splitting alone builds a solid but limited business; the larger value is in what groups spend together (Partiful's commerce model, Tricount's acquisition by a bank).

**What Yaarlo is not:** a WhatsApp replacement. Yaarlo works _alongside_ WhatsApp — invites and reminders share cleanly into it — and holds the plan and the money.

**Three hero features (the MVP must make these excellent):**

1. **Unlimited splitting, free forever.** No daily cap, no wait timers, no ads.
2. **"Yaarlo asks, so you don't have to."** Polite automatic reminders, one-tap UPI hand-off, clear settled status. Push text stays generic (rule 13); details appear only inside the app.
3. **Trip rooms.** Vote on dates and the stay, add every expense, one end-of-trip settle-up, and a shareable **Trip Wrap** card that never shows amounts or private content.

## 2. Revenue model and year-1 target

**Year-1 target: ₹5 crore revenue.**

| Layer                      | What                                                                                                         | Rule                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Free                       | Unlimited splitting, settling, reminders, plans, coordination chat                                           | Never paywalled                                                |
| **Trip Pass**              | One-time purchase per trip (receipt scans, trip timeline, export), cost split across the group inside Yaarlo | Price tested in interviews and beta before launch              |
| **Yaarlo Plus**            | Subscription for frequent organisers: AI scans, extra encrypted storage, insights, themes                    | Price shown incl. taxes; cancel in 2 taps; trial reminder      |
| Group bookings (post-beta) | Opt-in stays, activities, transport for trips, labelled "Yaarlo earns a commission"                          | Referral only; Yaarlo never holds money (rule 8); no data sold |

No ads. No data selling. Basic privacy and security are never paid features.

**Working maths (assumptions to test, not forecasts):** a ₹99 subscription nets about ₹71 after 18% GST and Google's 15%
subscription fee (≈ ₹856 per payer per year). ₹5 crore ≈ 58,000 paying users from subscriptions alone, or fewer with Trip
Pass and bookings revenue. At an assumed 3–5% paying rate that means ~1.2–2 million monthly active users.

**North-star metric:** weekly active groups. **Supporting:** share of trips fully settled; invited members who become
active; groups returning after 4 weeks; Trip Pass / Plus conversion.

## 3. How every feature is built (the "no mistakes" procedure)

1. **Plan** in the PR description: tables, RLS policies, functions, screens, tests, flags, data-safety impact.
2. **Branch** `feat/<phase>-<feature>` from latest `main`. One feature per PR.
3. **Database first:** migration + pgTAP allow/deny tests, applied to **staging** only.
4. **Logic second:** `packages/core` / `packages/crypto` with unit tests (test vectors for crypto).
5. **Screens third**, behind a `feature_flags` row (off by default).
6. **Verify:** CI green (lint, typecheck, unit, RLS, gitleaks, audit) + manual run on a real Android phone.
7. **Owner reviews and merges.** Migration then applied to **production**.
8. **Ship dark, then switch on** for testers, then everyone.

The `feature_flags` descriptions from Phase 0 use v1 numbering; the first Phase 2 migration updates them.

## 4. Tracks

| Track                     | What                                                                                                                                         | When                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| **A. Validation (owner)** | Interview 20–30 friend groups about trips, splitting and chasing money; test the prototype with 10–15 groups; test Trip Pass and Plus prices | Starts now, in parallel |
| **B. Phase 1 finish**     | Trip-focused prototype with illustrated people; design fixes; design system in code                                                          | Now                     |
| **C. MVP build**          | Phases 2–5 below                                                                                                                             | After B                 |
| **D. Beta gate**          | Independent security review (crypto + RLS), anonymous counts dashboard, closed beta with complete groups                                     | Before any real users   |
| **E. Monetise and grow**  | Trip Pass and Plus, then group bookings, map, streaks, Hindi                                                                                 | After beta evidence     |

---

## Phase 0 — Foundations ✅ DONE

Monorepo, strict TypeScript, security lint rules, gitleaks hook, CI with SHA-pinned actions, Dependabot, `main` ruleset,
`feature_flags` live on Supabase, threat model and crypto design.

## Phase 1 — Design system and trip prototype (in progress)

- "Obsidian & Vault" language: obsidian `#0C0D0B`, Warm Stone `#F3F3EF`, lime `#C6F05A` reserved for real actions, selected states and positive balances.
- Privacy explained in words wherever it appears, not just icons.
- Outfit with tabular numbers; a matching fallback for the ₹ sign (Outfit has no ₹ glyph).
- Accessibility: contrast checked, 48dp targets, font scaling to 200%, TalkBack labels, reduce-motion respected.
- Performance budget: cold start < 2s, 60 fps on a mid-range Android phone; blur falls back to solid on low-end devices.
- Prototype screens: onboarding with key ring, trip room, 3-tap split, plan cards, settle-up with reminders, Trip Wrap, Trip Pass / Plus.
- Then: tokens, ₹ fix and components in `packages/ui` with tests and a gallery screen, as one PR.

**Exit gate:** owner signs off the prototype; components tested.

## Phase 2 — Identity, keys and accounts

- Separate **staging** and **production** Supabase projects.
- Custom SMTP for OTP emails; production auth settings hardened.
- Google + email OTP sign-in; no phone numbers; **18+ gate**.
- Device keys (X25519 + Ed25519) in `expo-secure-store`; key-forge ring from the public-key fingerprint.
- Optional recovery passphrase (Argon2id); one phone per account.
- **Profile photos (NEW):** encrypted on the phone, visible only to members of shared groups, never public, no save or download option in the app, and shown only on screens with `FLAG_SECURE` (Android blocks screenshots and screen recording there). Honest limit: no app can stop someone photographing the screen with another device.
- Biometric app lock; account deletion in-app and on `apps/web` (deletion page, privacy policy, terms, `assetlinks.json`).
- Sentry with the personal-data scrubber.

**Exit gate:** crypto vectors + round-trips; RLS deny tests; deletion verified; dev build on a real phone.

## Phase 3 — Groups, trip rooms and coordination chat

- Groups with an optional **trip mode** (dates, stay, members).
- Invites by expiring link or QR, designed to share cleanly into WhatsApp. No contact upload.
- **Coordination chat:** text, bill photos, money cards, plan cards. No voice, calls or stickers in the MVP.
- **Polls** for dates and stays (encrypted like messages).
- Report / block / hide + moderation queue. Generic push only.

**Exit gate:** non-members get zero rows; DB holds ciphertext only; removed members can't read new messages; Maestro flow passes.

## Phase 4 — Money: unlimited split, reminders, settle

- Split logic (Equal, Exact, %, Shares, item claims), integer paise, fewest transfers. Property-tested.
- **No daily limits and no wait timers, ever** (guarded by a test).
- ₹ pill and `/split` in the chat; Warm Stone expense cards; balance strip calculated on the phone.
- **Reminders (NEW):** the person owed chooses gentle automatic reminders; Yaarlo sends them on their behalf with generic push text; snooze and "I've paid" from the reminder; per-group rate limits so nobody is spammed.
- **Trip settle-up:** one end-of-trip summary with the fewest transfers.
- UPI hand-off with honest states ("Marked paid — waiting to confirm" until the receiver confirms).

**Exit gate:** 100% branch coverage on split/simplify; no amount, name or UPI ID in any column, log or Sentry event.

## Phase 5 — Plan cards and Trip Wrap

- Plan cards: day, time, area chosen from a list. **No location permission and no map in the MVP.**
- **Trip Wrap (NEW):** a shareable image generated on the phone after a trip is settled — trip name, days, number of friends, illustrated avatars or initials, "all settled". Never amounts, messages, photos of people (unless each pictured person opts in) or exact places.
- Public plan pages stay off until post-beta.

**Exit gate:** Trip Wrap tested to contain no private data; plan RLS tests pass.

## Beta gate (Track D)

- Independent review of `packages/crypto`, key handling and RLS policies.
- **Anonymous counts dashboard:** group-level counts from data the server already holds (groups, joins, expenses recorded, return visits). No tracking SDK in the app; disclosed in the privacy policy.
- Closed beta with complete friend groups; DPDP Act notices and grievance contact in place.

## Later phases (after beta evidence)

- **Phase 6 — Trip Pass and Yaarlo Plus** via RevenueCat + Google Play Billing, verified webhooks only, honest paywall.
- **Phase 7 — AI receipt scan** ("Unseal for AI", opt-in every time; "Yaarlo keeps nothing").
- **Phase 8 — Group bookings** (opt-in, labelled commission, minimal data shared only when the user chooses).
- **Phase 9 — Map, streaks, Hindi and other Indian languages.**
- **Phase 10 — Hardening and public Play launch** (MASVS, backups/PITR, abuse limits, store assets, staged rollout).
- **Phase 11 — iOS.**

---

## 5. Decisions log

**2026-12-09:** owner holds all accounts; optional recovery passphrase; one phone per account; public plan pages opt-in with minimal fields.

**2026-12-10 (v2):** friend radar left out; staging project yes; no third-party analytics; prototype built as a design artifact; EXPO_TOKEN environment name still to confirm.

**2026-12-10 (v3, frozen):**

- Year-1 target ₹5 crore revenue.
- Focus: trip and outing rooms; "never chase a friend again"; works alongside WhatsApp.
- Coordination chat, not a WhatsApp replacement.
- Revenue: free core, Trip Pass, Yaarlo Plus, later group bookings. No ads, no data selling.
- Measurement: anonymous server-side group counts only.
- Independent security review before the closed beta.
- Profile photos encrypted, members-only, no download, screenshot-blocked screens.
- Project account email: gd@smsolutions.net.in. Repo `gd-commits/Yaarlo` is public with `main` protected.
