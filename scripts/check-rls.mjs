#!/usr/bin/env node
/**
 * Enforces CLAUDE.md database rules on every migration, in CI and locally (`pnpm check:rls`):
 *  - Rule 1: every table created in a migration has ENABLE and FORCE ROW LEVEL SECURITY
 *            in the SAME migration, and is covered by at least one pgTAP test file.
 *  - Rule 11: every SECURITY DEFINER function sets search_path = '' and revokes
 *             execute from public and anon.
 * It is a fast static guard; the pgTAP tests prove the policies actually behave.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const stripComments = (sql) => sql.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

const IDENT = String.raw`(?:"[^"]+"|[a-zA-Z_][\w$]*)`;
const QUALIFIED = String.raw`(${IDENT}(?:\s*\.\s*${IDENT})?)`;

/** Normalise `Public."Feature_Flags"` → `public.feature_flags`; bare names default to public. */
export function normaliseName(raw) {
  const parts = raw.split('.').map((p) => p.trim().replace(/^"|"$/g, '').toLowerCase());
  return parts.length === 1 ? `public.${parts[0]}` : parts.join('.');
}

/**
 * @param {{ name: string, sql: string }[]} migrations
 * @param {string[]} testSources contents of pgTAP test files
 * @returns {string[]} problems found (empty means OK)
 */
export function checkMigrations(migrations, testSources) {
  const problems = [];
  const allTests = testSources.map((t) => t.toLowerCase()).join('\n');

  for (const { name, sql: raw } of migrations) {
    const sql = stripComments(raw);

    const created = [
      ...sql.matchAll(
        new RegExp(
          String.raw`create\s+(?:unlogged\s+)?table\s+(?:if\s+not\s+exists\s+)?${QUALIFIED}`,
          'gi',
        ),
      ),
    ].map((m) => normaliseName(m[1]));

    const altered = (kind) =>
      new Set(
        [
          ...sql.matchAll(
            new RegExp(
              String.raw`alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${QUALIFIED}\s+${kind}\s+row\s+level\s+security`,
              'gi',
            ),
          ),
        ].map((m) => normaliseName(m[1])),
      );
    const enabled = altered('enable');
    const forced = altered('force');

    for (const table of created) {
      if (!enabled.has(table))
        problems.push(`${name}: ${table} is missing ENABLE ROW LEVEL SECURITY`);
      if (!forced.has(table))
        problems.push(`${name}: ${table} is missing FORCE ROW LEVEL SECURITY`);
      const bare = table.split('.').pop();
      if (!new RegExp(String.raw`\b${bare}\b`).test(allTests)) {
        problems.push(`${name}: ${table} has no pgTAP test in supabase/tests`);
      }
    }

    const fnRe = new RegExp(
      String.raw`create\s+(?:or\s+replace\s+)?function\s+${QUALIFIED}\s*\(([\s\S]*?)\)[\s\S]*?(?=create\s+(?:or\s+replace\s+)?function|$)`,
      'gi',
    );
    for (const m of sql.matchAll(fnRe)) {
      const body = m[0];
      if (!/security\s+definer/i.test(body)) continue;
      const fn = normaliseName(m[1]);
      if (!/set\s+search_path\s*(?:=|to)\s*''/i.test(body)) {
        problems.push(`${name}: SECURITY DEFINER function ${fn} must set search_path = ''`);
      }
      const bare = fn.split('.').pop();
      const revokeRe = (role) =>
        new RegExp(
          String.raw`revoke\s+(?:all|execute)[\s\S]*?function\s+(?:${IDENT}\s*\.\s*)?"?${bare}"?[\s\S]*?from[^;]*\b${role}\b`,
          'i',
        );
      if (!revokeRe('public').test(sql) || !revokeRe('anon').test(sql)) {
        problems.push(
          `${name}: SECURITY DEFINER function ${fn} must revoke execute from public and anon`,
        );
      }
    }
  }
  return problems;
}

function readSqlDir(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => ({ name: f, sql: readFileSync(join(dir, f), 'utf8') }));
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] ?? '').href;
if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const migrations = readSqlDir(join(root, 'supabase', 'migrations'));
  const tests = readSqlDir(join(root, 'supabase', 'tests')).map((t) => t.sql);
  const problems = checkMigrations(migrations, tests);
  if (problems.length) {
    console.error('Database security check failed (CLAUDE.md rules 1 and 11):');
    for (const p of problems) console.error(`  ✗ ${p}`);
    process.exit(1);
  }
  console.log(`Database security check passed (${migrations.length} migration file(s)).`);
}
