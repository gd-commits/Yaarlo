# Yaarlo threat model

Living document. Each phase adds its feature here before code (STRIDE: Spoofing, Tampering,
Repudiation, Information disclosure, Denial of service, Elevation of privilege).

## Assets

Message text, expense records and amounts, bill and streak photos, UPI IDs, group membership,
approximate locations, account identity (email), device private keys, auth tokens.

## Attackers

| Attacker                                    | Can do                                     | Main defences                                                     |
| ------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| Another Yaarlo user                         | Call the API directly with their own token | RLS on every table; pgTAP deny tests                              |
| Removed group member                        | Keep old app data                          | Group key rotation on removal                                     |
| Someone who steals the database or a backup | Read all rows                              | Private content is ciphertext only                                |
| Malicious or compromised server             | Change or inject rows                      | Signed content; client validates everything with zod              |
| Thief with an unlocked phone                | Open the app                               | Biometric lock; `FLAG_SECURE`; no backups                         |
| Malware/other apps on the phone             | Read app storage                           | Keys in Keystore-backed secure store; encrypted cache             |
| Network attacker                            | Intercept traffic                          | HTTPS only, no cleartext; no secrets in the app                   |
| Supply-chain attacker                       | Publish a bad package/action               | Pinned versions + lockfile, SHA-pinned actions, audit, Dependabot |
| Developer mistake                           | Commit a key, skip RLS, log data           | gitleaks hook + CI, RLS checker, lint rules, PR checklist         |
| Bad AI output                               | Return wrong or hostile JSON               | Strict schema, zod validation, user confirms                      |
| Webhook forger                              | Fake a purchase                            | HMAC verification + idempotency                                   |

## Phase 0 controls in place

- ESLint blocks other crypto libraries, libsodium outside `packages/crypto`, AsyncStorage, `Math.random`, `console`.
- `scripts/check-rls.mjs` + `supabase/tests/00_rls_everywhere.test.sql` fail any table without ENABLE + FORCE RLS.
- gitleaks pre-commit hook and CI job with Yaarlo-specific rules (Supabase secret keys, service-role JWTs, Razorpay, RevenueCat).
- App config rejects anything that looks like a server secret (`@yaarlo/api` `parsePublicEnv`).
- Android: `allowBackup=false`, no cleartext, R8 + resource shrinking, contacts/phone/background-location permissions blocked.
