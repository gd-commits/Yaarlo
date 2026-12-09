-- Catch-all guard for CLAUDE.md rule 1: EVERY table in the public schema must have
-- row level security both enabled and forced. A new table that forgets this fails CI.
begin;
select plan(2);

select is(
  array(
    select c.relname::text
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity
    order by 1
  ),
  array[]::text[],
  'every public table has ROW LEVEL SECURITY enabled'
);

select is(
  array(
    select c.relname::text
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relforcerowsecurity
    order by 1
  ),
  array[]::text[],
  'every public table has ROW LEVEL SECURITY forced'
);

select * from finish();
rollback;
