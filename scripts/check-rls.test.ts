import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain .mjs script without type declarations
import { checkMigrations } from './check-rls.mjs';

const check = (sql: string, tests: string[] = ['select plan(1); -- things']) =>
  checkMigrations([{ name: '001.sql', sql }], tests) as string[];

describe('check-rls', () => {
  it('passes a table with ENABLE + FORCE RLS and a test', () => {
    expect(
      check(`
        create table public.things (id uuid primary key);
        alter table public.things enable row level security;
        alter table public.things force row level security;
      `),
    ).toEqual([]);
  });

  it('flags a table without RLS', () => {
    const problems = check('create table things (id int);');
    expect(problems.join()).toMatch(/missing ENABLE/);
    expect(problems.join()).toMatch(/missing FORCE/);
  });

  it('flags a table that only enables but does not force RLS', () => {
    expect(
      check(`create table if not exists things (id int);
             alter table things enable row level security;`).join(),
    ).toMatch(/missing FORCE/);
  });

  it('flags a table with no pgTAP test', () => {
    expect(
      check(
        `create table secrets (id int);
         alter table secrets enable row level security;
         alter table secrets force row level security;`,
        ['-- nothing here'],
      ).join(),
    ).toMatch(/no pgTAP test/);
  });

  it('ignores RLS statements that are commented out', () => {
    expect(
      check(`create table things (id int);
             -- alter table things enable row level security;
             /* alter table things force row level security; */`).length,
    ).toBe(2);
  });

  it('requires SECURITY DEFINER functions to pin search_path and revoke access', () => {
    const bad = check(`create function public.do_it() returns void
                       language sql security definer as $$ select 1 $$;`);
    expect(bad.join()).toMatch(/search_path/);
    expect(bad.join()).toMatch(/revoke execute/);

    const good = check(`create function public.do_it() returns void
                        language sql security definer set search_path = '' as $$ select 1 $$;
                        revoke execute on function public.do_it() from public, anon;`);
    expect(good).toEqual([]);
  });
});
