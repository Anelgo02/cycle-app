-- Slice 0: Privacy-by-Design Foundation Schema & Row Level Security
-- Principle: Sensitive health data is strictly owner-only by default.
-- Social features in later slices will read only explicit opt-in projections, never raw cycle_logs or profiles.

create extension if not exists pgcrypto;

-- Cycle phase enum used across domain, projections, goals, and anonymous community
do $$
begin
  if not exists (select 1 from pg_type where typname = 'cycle_phase') then
    create type public.cycle_phase as enum (
      'menstrual',
      'follicular',
      'ovulatory',
      'luteal'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'sharing_visibility') then
    create type public.sharing_visibility as enum (
      'private',
      'circles_only'
    );
  end if;
end $$;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- User profile & privacy-by-default preferences
-- Strictly owner-only: other users never query this table directly.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  default_cycle_length integer not null default 28
    check (default_cycle_length between 20 and 45),
  default_period_length integer not null default 5
    check (default_period_length between 2 and 10),
  default_visibility public.sharing_visibility not null default 'private',
  community_opt_in boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (
    auth.uid() = id
    and default_visibility = 'private'
    and community_opt_in = false
  );

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles
  for delete
  to authenticated
  using (auth.uid() = id);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Sensitive menstrual cycle start logs (strictly owner-only, never exposed socially)
create table if not exists public.cycle_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_start_date date not null,
  period_end_date date,
  cycle_length_override integer
    check (cycle_length_override is null or cycle_length_override between 20 and 45),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint cycle_logs_valid_dates check (
    period_end_date is null or period_end_date >= period_start_date
  ),
  constraint cycle_logs_unique_user_start unique (user_id, period_start_date)
);

create index if not exists idx_cycle_logs_user_start_desc
  on public.cycle_logs (user_id, period_start_date desc);

alter table public.cycle_logs enable row level security;
alter table public.cycle_logs force row level security;

drop policy if exists "cycle_logs_select_own" on public.cycle_logs;
create policy "cycle_logs_select_own"
  on public.cycle_logs
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "cycle_logs_insert_own" on public.cycle_logs;
create policy "cycle_logs_insert_own"
  on public.cycle_logs
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "cycle_logs_update_own" on public.cycle_logs;
create policy "cycle_logs_update_own"
  on public.cycle_logs
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "cycle_logs_delete_own" on public.cycle_logs;
create policy "cycle_logs_delete_own"
  on public.cycle_logs
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop trigger if exists trg_cycle_logs_updated_at on public.cycle_logs;
create trigger trg_cycle_logs_updated_at
  before update on public.cycle_logs
  for each row
  execute function public.set_updated_at();
