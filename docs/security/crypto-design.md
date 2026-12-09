# Yaarlo crypto design

Status: **design for Phase 1–2, not yet implemented.** Changes to this file need review before code.
Library: `react-native-libsodium` only, wrapped by `packages/crypto` (CLAUDE.md rule 4).

## Goals

- The server (Supabase), Yaarlo staff and anyone who steals the database see **ciphertext only** for
  messages, expenses, bill photos and streak photos.
- A person removed from a group cannot read anything sent after removal.
- The server cannot forge a message from a group member.

## Non-goals at launch (stated honestly)

- **Metadata is visible to the server:** who is in which group, when messages are sent, message sizes.
- **No forward secrecy per message** (no Double Ratchet / MLS at launch). If a device's keys are
  stolen, that group's history under the current group key can be read. Group keys rotate on
  membership change; scheduled rotation is a later improvement. MLS is the long-term path.
- **One device per account** (owner decision). Multi-device comes later.

## Keys

| Key                              | Algorithm                                                                   | Where it lives                                            |
| -------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------- |
| Device encryption key pair       | X25519 (`crypto_box_keypair`)                                               | private: `expo-secure-store`; public: `device_keys` table |
| Device signing key pair          | Ed25519 (`crypto_sign_keypair`)                                             | private: `expo-secure-store`; public: `device_keys` table |
| Group key (per group, per epoch) | 32 random bytes                                                             | sealed per member in `group_key_envelopes`                |
| Backup key                       | Argon2id (`crypto_pwhash`, OPSLIMIT/MEMLIMIT_MODERATE, random 16-byte salt) | never stored; derived from the passphrase                 |

## Content encryption

- AEAD: XChaCha20-Poly1305-IETF (`crypto_aead_xchacha20poly1305_ietf_*`).
- Nonce: 24 random bytes per encryption from `randombytes_buf`. Random 192-bit nonces make reuse
  practically impossible; a test asserts uniqueness over many encryptions.
- Associated data binds ciphertext to its context: `yaarlo|v1|<kind>|<group_id>|<epoch>|<record_id>`.
  Moving a ciphertext to another group, record or type makes decryption fail.
- Envelope format (versioned): `v1 || nonce || ciphertext`, base64url in the database.

## Group key distribution

1. The creator generates group key epoch 1 and seals it to each member's X25519 public key with
   `crypto_box_seal`, storing one row per member device in `group_key_envelopes`.
2. On member removal or leave, a remaining member generates epoch N+1 and seals it to the remaining
   members only. New content uses the newest epoch.
3. Public keys are fetched from `device_keys`. Safety numbers (fingerprint comparison) are shown in
   group info so friends can verify each other in person.

## Signing

Each message/expense payload is signed (Ed25519 detached) by the sender's device key before
encryption. Receivers verify against the sender's published signing key; failures are shown as
"couldn't verify" and the content is hidden.

## Backup (optional, owner decision)

`bundle = {x25519_sk, ed25519_sk, group keys}` → encrypted with the Argon2id-derived key using the
same AEAD → stored in `key_backups` (ciphertext, salt, params, version). Yaarlo cannot reset a
forgotten passphrase; the UI says this plainly.

## Testing (required for every crypto change)

- Known-answer test vectors from libsodium for each primitive.
- Round-trip tests for every envelope kind.
- Negative tests: wrong key, tampered ciphertext, tampered associated data, wrong epoch, bad signature.
- Nonce uniqueness test.
