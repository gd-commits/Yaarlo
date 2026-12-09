/**
 * @yaarlo/crypto — the only place in Yaarlo that performs cryptography (CLAUDE.md rule 4).
 *
 * Phase 1 adds, each with published test vectors and round-trip tests:
 *   - ready()            libsodium initialisation
 *   - randomBytes()      secure randomness (replaces any use of Math.random)
 *   - device key pairs   X25519 (encryption) + Ed25519 (signing)
 *   - sealed group keys  crypto_box_seal
 *   - content encryption XChaCha20-Poly1305 AEAD with random 24-byte nonces
 *   - key backup         Argon2id (crypto_pwhash) passphrase wrapping
 *
 * See docs/security/crypto-design.md. ESLint blocks every other crypto library repo-wide.
 */
export {};
