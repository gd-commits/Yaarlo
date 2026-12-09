-- feature_flags: allowed and denied access (CLAUDE.md rule 1).
begin;
select plan(9);

select has_table('public', 'feature_flags', 'feature_flags exists');
select ok(
  (select relrowsecurity and relforcerowsecurity from pg_class where oid = 'public.feature_flags'::regclass),
  'feature_flags has RLS enabled and forced'
);
select ok(
  (select count(*) = 6 from public.feature_flags where not enabled),
  'all seeded phase flags start OFF'
);

-- ── Anonymous visitors: denied ───────────────────────────────────────────────
set local role anon;
select throws_ok(
  'select * from public.feature_flags',
  '42501', null,
  'anon cannot read feature flags'
);
reset role;

-- ── Signed-in users: may read, may not change ────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}';

select ok(
  (select count(*) >= 6 from public.feature_flags),
  'a signed-in user can read feature flags'
);
select throws_ok(
  $$insert into public.feature_flags (key) values ('sneaky')$$,
  '42501', null,
  'a signed-in user cannot create flags'
);
select throws_ok(
  $$update public.feature_flags set enabled = true where key = 'premium'$$,
  '42501', null,
  'a signed-in user cannot switch a flag on (e.g. unlock premium)'
);
select throws_ok(
  $$delete from public.feature_flags$$,
  '42501', null,
  'a signed-in user cannot delete flags'
);
reset role;

select ok(
  (select not enabled from public.feature_flags where key = 'premium'),
  'premium is still off after the denied attempts'
);

select * from finish();
rollback;
