# Google Play Data safety notes

Update this file in the same PR as any change to what Yaarlo collects (CLAUDE.md "Store compliance").
The Play Console form is filled in from this file before each release.

| Data type                                      | Collected? | Shared? | Purpose | Encrypted in transit | User can delete | Since |
| ---------------------------------------------- | ---------- | ------- | ------- | -------------------- | --------------- | ----- |
| _(nothing yet — Phase 0 app collects no data)_ |            |         |         |                      |                 |       |

Planned (fill in when the phase ships):

- Phase 1: email address (account management), app-generated user ID.
- Phase 2: messages — end-to-end encrypted; Yaarlo cannot read them.
- Phase 3: expense records and bill photos — end-to-end encrypted.
- Phase 4: approximate location (foreground only, coarse area).
- Phase 6: bill photo sent for AI reading only when the user opts in for that bill (processed, not stored).
- Phase 7: purchase history (via Google Play / RevenueCat).

Deletion: in the app and at `https://yaarlo.app/delete-account`.
