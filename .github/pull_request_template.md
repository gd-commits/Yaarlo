## What this PR does

<!-- One feature per PR. -->

## Security checklist (CLAUDE.md)

- [ ] New tables: `ENABLE` + `FORCE ROW LEVEL SECURITY` and pgTAP allow/deny tests
- [ ] Private content is encrypted on the device via `@yaarlo/crypto`; no plaintext columns
- [ ] No secrets in client code; only the three `EXPO_PUBLIC_*` values
- [ ] No personal data in logs, Sentry, analytics or push text
- [ ] Edge Functions: JWT check, zod input, rate limit, generic errors
- [ ] Deep-link params parsed with zod
- [ ] Data collected changed? Privacy policy + `docs/store/data-safety.md` updated
- [ ] Shipped behind a `feature_flags` row
