-- =====================================================================
-- MarketAI Studio — Prompt 2: profiles, onboarding & smart business profile
--
-- Run AFTER 0001_init.sql, in Supabase → SQL Editor. Safe to run again.
-- Moves any existing brand data from `businesses` into the new tables
-- before removing the old columns, so nothing is lost.
-- =====================================================================

-- ---------- profiles: one per user (personal details) -----------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 120),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- businesses: category + description ------------------------
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'businesses' and column_name = 'type') then
    alter table public.businesses rename column type to category;
  end if;
end $$;

alter table public.businesses add column if not exists description text;
alter table public.businesses add column if not exists website text;
alter table public.businesses alter column category set default 'Restaurant';

update public.businesses set category = 'Other Hospitality Business'
where category not in ('Restaurant', 'Cafe', 'Hotel', 'Resort', 'Bakery', 'Cloud Kitchen', 'Other Hospitality Business');

alter table public.businesses drop constraint if exists businesses_category_check;
alter table public.businesses add constraint businesses_category_check
  check (category in ('Restaurant', 'Cafe', 'Hotel', 'Resort', 'Bakery', 'Cloud Kitchen', 'Other Hospitality Business'));
alter table public.businesses drop constraint if exists businesses_description_check;
alter table public.businesses add constraint businesses_description_check check (char_length(description) <= 1000);

-- ---------- brand_profiles: look & feel -------------------------------
create table if not exists public.brand_profiles (
  id               uuid primary key default gen_random_uuid(),
  business_id      uuid not null unique references public.businesses (id) on delete cascade,
  owner_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  logo_path        text,
  primary_color    text not null default '#8b5cf6' check (primary_color ~ '^#[0-9a-fA-F]{6}$'),
  secondary_color  text not null default '#f59e0b' check (secondary_color ~ '^#[0-9a-fA-F]{6}$'),
  personality      text check (personality in ('Luxury', 'Elegant', 'Friendly', 'Modern', 'Traditional', 'Premium', 'Casual')),
  writing_style    text check (char_length(writing_style) <= 60),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists brand_profiles_owner_idx on public.brand_profiles (owner_id);

-- ---------- business_audiences: who the customers are -----------------
create table if not exists public.business_audiences (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  audience     text not null check (char_length(audience) between 1 and 60),
  is_custom    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (business_id, audience)
);
create index if not exists business_audiences_owner_idx on public.business_audiences (owner_id);

-- ---------- marketing_goals -------------------------------------------
create table if not exists public.marketing_goals (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal         text not null check (char_length(goal) between 1 and 80),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (business_id, goal)
);
create index if not exists marketing_goals_owner_idx on public.marketing_goals (owner_id);

-- ---------- social_accounts: public profile links only ----------------
-- No passwords or tokens are stored here. Official connections (OAuth)
-- will be added later; tokens must then live server-side only.
create table if not exists public.social_accounts (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references public.businesses (id) on delete cascade,
  owner_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  platform           text not null check (platform in ('instagram', 'facebook', 'linkedin', 'youtube')),
  profile_url        text not null check (profile_url ~* '^https://' and char_length(profile_url) <= 300),
  connection_status  text not null default 'url_saved' check (connection_status in ('url_saved', 'connected')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (business_id, platform)
);
create index if not exists social_accounts_owner_idx on public.social_accounts (owner_id);

-- ---------- ai_preferences: how the AI should write -------------------
create table if not exists public.ai_preferences (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null unique references public.businesses (id) on delete cascade,
  owner_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content_language   text not null default 'English',
  marketing_tone     text not null default 'Balanced',
  content_types      text[] not null default '{}',
  posting_frequency  text not null default '3 posts a week',
  platforms          text[] not null default '{Instagram,Facebook}',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists ai_preferences_owner_idx on public.ai_preferences (owner_id);

-- ---------- onboarding_progress: resume where you left off ------------
create table if not exists public.onboarding_progress (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  current_step     integer not null default 1 check (current_step between 1 and 6),
  completed_steps  integer[] not null default '{}',
  draft            jsonb not null default '{}'::jsonb,
  completed_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------- move old brand columns into the new tables ----------------
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'businesses' and column_name = 'primary_color') then
    insert into public.brand_profiles (business_id, owner_id, primary_color, secondary_color, writing_style)
    select id, owner_id,
           coalesce(nullif(primary_color, ''), '#8b5cf6'),
           coalesce(nullif(secondary_color, ''), '#f59e0b'),
           voice
    from public.businesses
    on conflict (business_id) do nothing;

    update public.businesses set description = coalesce(description, nullif(usp, ''), nullif(tagline, ''));

    insert into public.business_audiences (business_id, owner_id, audience, is_custom)
    select id, owner_id, left(audience, 60), true from public.businesses where coalesce(audience, '') <> ''
    on conflict do nothing;

    insert into public.social_accounts (business_id, owner_id, platform, profile_url)
    select id, owner_id, 'instagram', 'https://instagram.com/' || ltrim(instagram, '@')
    from public.businesses where coalesce(instagram, '') <> '' and instagram !~* '^https://'
    on conflict do nothing;

    alter table public.businesses
      drop column if exists tagline, drop column if exists instagram, drop column if exists voice,
      drop column if exists audience, drop column if exists usp,
      drop column if exists primary_color, drop column if exists secondary_color;
  end if;
end $$;

-- ---------- keep updated_at fresh on every table ----------------------
do $$
declare t text;
begin
  foreach t in array array['profiles', 'businesses', 'brand_profiles', 'business_audiences', 'marketing_goals',
                           'social_accounts', 'ai_preferences', 'onboarding_progress'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

-- ---------- signup: create profile + onboarding row (not a business) --
-- The business is created in onboarding step 1, so we never ask twice.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''))
  on conflict (id) do nothing;
  insert into public.onboarding_progress (owner_id) values (new.id)
  on conflict (owner_id) do nothing;
  return new;
end;
$$;

-- Existing users (created before this migration) get the same rows.
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;
insert into public.onboarding_progress (owner_id) select id from auth.users on conflict (owner_id) do nothing;

-- ---------- Row Level Security ----------------------------------------
alter table public.profiles            enable row level security;
alter table public.brand_profiles      enable row level security;
alter table public.business_audiences  enable row level security;
alter table public.marketing_goals     enable row level security;
alter table public.social_accounts     enable row level security;
alter table public.ai_preferences      enable row level security;
alter table public.onboarding_progress enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users can insert own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Users can update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Child tables: you must own the row AND the business it points to.
do $$
declare t text;
begin
  foreach t in array array['brand_profiles', 'business_audiences', 'marketing_goals', 'social_accounts', 'ai_preferences'] loop
    execute format('drop policy if exists "Owners can read" on public.%I', t);
    execute format('drop policy if exists "Owners can insert" on public.%I', t);
    execute format('drop policy if exists "Owners can update" on public.%I', t);
    execute format('drop policy if exists "Owners can delete" on public.%I', t);
    execute format('create policy "Owners can read" on public.%I for select to authenticated using (owner_id = (select auth.uid()))', t);
    execute format($p$create policy "Owners can insert" on public.%I for insert to authenticated with check (
      owner_id = (select auth.uid())
      and exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())))$p$, t);
    execute format($p$create policy "Owners can update" on public.%I for update to authenticated
      using (owner_id = (select auth.uid()))
      with check (owner_id = (select auth.uid())
        and exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())))$p$, t);
    execute format('create policy "Owners can delete" on public.%I for delete to authenticated using (owner_id = (select auth.uid()))', t);
  end loop;
end $$;

drop policy if exists "Owners can read" on public.onboarding_progress;
drop policy if exists "Owners can insert" on public.onboarding_progress;
drop policy if exists "Owners can update" on public.onboarding_progress;
create policy "Owners can read" on public.onboarding_progress for select to authenticated using (owner_id = (select auth.uid()));
create policy "Owners can insert" on public.onboarding_progress for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Owners can update" on public.onboarding_progress for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- ---------- Save a whole list in one step (all-or-nothing) ------------
-- These run with the caller's permissions, so RLS still applies.
create or replace function public.set_business_audiences(p_business uuid, p_items jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.business_audiences a
  where a.business_id = p_business
    and a.audience not in (select x ->> 'audience' from jsonb_array_elements(p_items) x);
  insert into public.business_audiences (business_id, audience, is_custom)
  select p_business, x ->> 'audience', coalesce((x ->> 'is_custom')::boolean, false)
  from jsonb_array_elements(p_items) x
  on conflict (business_id, audience) do update set is_custom = excluded.is_custom;
end;
$$;

create or replace function public.set_marketing_goals(p_business uuid, p_goals text[])
returns void language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.marketing_goals g where g.business_id = p_business and not (g.goal = any (p_goals));
  insert into public.marketing_goals (business_id, goal)
  select p_business, unnest(p_goals)
  on conflict (business_id, goal) do nothing;
end;
$$;

revoke execute on function public.set_business_audiences(uuid, jsonb) from public, anon;
revoke execute on function public.set_marketing_goals(uuid, text[]) from public, anon;
grant execute on function public.set_business_audiences(uuid, jsonb) to authenticated;
grant execute on function public.set_marketing_goals(uuid, text[]) to authenticated;

-- ---------- API access (see note in 0001_init.sql) --------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.profiles, public.businesses, public.brand_profiles, public.business_audiences,
  public.marketing_goals, public.social_accounts, public.ai_preferences, public.onboarding_progress
  to authenticated;
