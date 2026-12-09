// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

/**
 * Security rules from CLAUDE.md are enforced here so a mistake fails the commit and CI,
 * not just a code review.
 */

// Rule 4: only packages/crypto may do cryptography, and only with react-native-libsodium.
const FORBIDDEN_CRYPTO = [
  'crypto',
  'node:crypto',
  'crypto-js',
  'tweetnacl',
  'tweetnacl-util',
  'libsodium-wrappers',
  'libsodium-wrappers-sumo',
  'expo-crypto',
  'react-native-quick-crypto',
  'react-native-aes-crypto',
  'node-forge',
  'bcryptjs',
  'jsencrypt',
];
const FORBIDDEN_CRYPTO_PATTERNS = ['@noble/*', '@stablelib/*'];

const restrictedImports = (/** @type {{allowLibsodium?: boolean}} */ opts = {}) => [
  'error',
  {
    paths: [
      ...FORBIDDEN_CRYPTO.map((name) => ({
        name,
        message: 'CLAUDE.md rule 4: use @yaarlo/crypto, never another crypto library.',
      })),
      ...(opts.allowLibsodium
        ? []
        : [
            {
              name: 'react-native-libsodium',
              message: 'CLAUDE.md rule 4: libsodium may only be imported inside packages/crypto.',
            },
          ]),
      {
        name: '@react-native-async-storage/async-storage',
        message:
          'CLAUDE.md rule 5: keys and tokens go in expo-secure-store. Cached data uses the encrypted MMKV store.',
      },
    ],
    patterns: [
      {
        group: FORBIDDEN_CRYPTO_PATTERNS,
        message: 'CLAUDE.md rule 4: use @yaarlo/crypto, never another crypto library.',
      },
    ],
  },
];

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.expo/**',
      '**/coverage/**',
      'apps/mobile/android/**',
      'apps/mobile/ios/**',
      'supabase/functions/**', // Deno code: linted with `deno lint` once functions exist
      '**/expo-env.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
    },
    rules: {
      'no-restricted-imports': restrictedImports(),
      // Rule 6: no ad-hoc logging that could leak personal data. Use the scrubbed logger.
      'no-console': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // Math.random is not cryptographically secure. Randomness comes from @yaarlo/crypto.
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Use randomBytes() from @yaarlo/crypto. Math.random is not secure.',
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['packages/crypto/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': restrictedImports({ allowLibsodium: true }),
    },
  },
  {
    files: ['**/*.tsx', 'apps/mobile/**/*.ts'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    files: ['scripts/**/*.mjs', '*.config.{js,mjs,cjs}', 'apps/mobile/*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node } },
    rules: { 'no-console': 'off' },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    rules: { 'no-restricted-properties': 'off' },
  },
);
