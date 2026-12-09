-- Phase 0: feature flags so features can ship dark (CLAUDE.md "How to work").
-- Signed-in users may READ flags. Nobody can change them from the app: flags are changed
-- only by migrations or by an admin with the server-side secret key.

create table public.feature_flags (
  key          text primary key
               check (key ~ '^[a-z][a-z0-9_]{1,62}$'),
  enabled      boolean     not null default false,
  description  text        not null default ''
               check (char_length(description) <= 500),
  updated_at   timestamptz not null default now()
);

comment on table public.feature_flags is
  'Feature switches. Read-only to signed-in users; written only by migrations/admin.';

-- Rule 1: ENABLE + FORCE row level security in the same migration.
alter table public.feature_flags enable row level security;
alter table public.feature_flags force row level security;

-- Least privilege at the grant level too, not just policies.
revoke all on table public.feature_flags from anon, authenticated, public;
grant select on table public.feature_flags to authenticated;

create policy "feature_flags: signed-in users can read"
  on public.feature_flags
  for select
  to authenticated
  using (true);

-- Keep updated_at honest without trusting the client.
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.touch_updated_at() from public, anon, authenticated;

create trigger feature_flags_touch_updated_at
  before update on public.feature_flags
  for each row execute function public.touch_updated_at();

-- Flags for the phases in docs/PLAN.md. All start OFF.
insert into public.feature_flags (key, description) values
  ('groups_chat',   'Phase 2: groups and end-to-end encrypted chat'),
  ('split_money',   'Phase 3: expenses, balances and UPI settle-up'),
  ('plans_map',     'Phase 4: plans on a map'),
  ('streaks',       'Phase 5: streaks'),
  ('ai_split',      'Phase 6: AI bill reading (opt-in per use)'),
  ('premium',       'Phase 7: premium via RevenueCat');
