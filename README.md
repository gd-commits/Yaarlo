# Yaarlo

Split money, end-to-end encrypted group chat, plans on a map and streaks — for friends.
Android first (Google Play), iOS later from the same code.

- Rules for everyone working on this repo: [`CLAUDE.md`](CLAUDE.md)
- Build plan and phases: [`docs/PLAN.md`](docs/PLAN.md)
- Security: [`docs/security/threat-model.md`](docs/security/threat-model.md), [`docs/security/crypto-design.md`](docs/security/crypto-design.md)

## Repo layout

```
apps/mobile        Expo app (Expo Router, TypeScript strict, New Architecture)
packages/core      Pure domain logic (money in integer paise, splits, streaks)
packages/crypto    All cryptography (libsodium only) — Phase 1
packages/api       Supabase client + zod schemas; public-config guard
packages/ui        Glow theme tokens (contrast-tested)
supabase/          Migrations, pgTAP tests, Edge Functions
scripts/           Repo checks (RLS / SECURITY DEFINER guard)
```

## First-time setup (Windows)

1. Install **Node 22+**, **pnpm 10** (`npm i -g pnpm@10.28.0`), **Git** and **gitleaks** (`winget install gitleaks`).
2. For the local database: install **Docker Desktop**.
3. In this folder:
   ```
   git init -b main
   pnpm install
   pnpm test && pnpm typecheck && pnpm lint && pnpm check:rls
   pnpm db:start      # local Supabase (needs Docker)
   pnpm db:test       # pgTAP RLS tests
   ```
4. Copy `.env.example` to `apps/mobile/.env.local` once Supabase is running.
5. Run the app on an Android phone/emulator: `pnpm mobile` (Expo Go works for the Phase 0 shell;
   later phases need a development build).

## Everyday commands

| Command          | What it checks                                                |
| ---------------- | ------------------------------------------------------------- |
| `pnpm lint`      | Code rules, including the security lint rules                 |
| `pnpm typecheck` | TypeScript in every package                                   |
| `pnpm test`      | Unit tests (money, theme contrast, config guard, RLS checker) |
| `pnpm check:rls` | Every table has ENABLE + FORCE RLS and a test                 |
| `pnpm db:test`   | pgTAP allow/deny tests against local Supabase                 |

Every commit runs gitleaks + lint-staged; every PR runs the full CI in `.github/workflows/ci.yml`.

## After pushing to GitHub — turn these on

Settings → Branches → add a rule (or ruleset) for `main`:

- Require a pull request before merging
- Require status checks: **Lint, typecheck & unit tests**, **RLS tests (pgTAP)**, **Secret scan (gitleaks)**, **Dependency audit**
- Block force pushes

Settings → Code security: turn on **Dependabot alerts**, **Dependabot security updates** and **Secret scanning + push protection**.
