-- Slice 1: Auth & Privacy-First Profile Onboarding
-- Adds explicit health data consent tracking, automatic private-by-default profile provisioning
-- on auth signup, and an atomic privacy reset RPC.

alter table public.profiles
  add column if not exists privacy_policy_version text not null default 'v1',
  add column if not exists health_data_consent_at timestamptz,
  add column if not exists onboarding_completed_at timestamptz;

alter table public.profiles
  drop constraint if exists profiles_onboarding_requires_consent;

alter table public.profiles
  add constraint profiles_onboarding_requires_consent check (
    onboarding_completed_at is null or health_data_consent_at is not null
  );

-- Automatically provision a strictly private profile whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  initial_name text;
begin
  initial_name := left(
    btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')),
    40
  );

  insert into public.profiles (
    id,
    display_name,
    default_visibility,
    community_opt_in
  )
  values (
    new.id,
    initial_name,
    'private',
    false
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Atomic privacy reset ("Torna tutto Privato") for authenticated users.
create or replace function public.reset_my_privacy_to_private()
returns public.profiles
language plpgsql
security invoker
set search_path = public
as $$
declare
  updated_profile public.profiles;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.profiles
  set
    default_visibility = 'private',
    community_opt_in = false
  where id = auth.uid()
  returning * into updated_profile;

  return updated_profile;
end;
$$;
