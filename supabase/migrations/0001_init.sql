-- =====================================================================
-- MarketAI Studio — database setup (run once in Supabase → SQL Editor)
--
-- Creates the tables, security rules (Row Level Security) and the
-- private "media" storage bucket. Every row belongs to one user
-- (owner_id) and the rules make sure users can only see their own data.
-- Safe to run again: it uses "if not exists" / "or replace" everywhere.
-- =====================================================================

-- ---------- Businesses (the Brand Profile) ----------------------------
create table if not exists public.businesses (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  name            text not null default 'My Business' check (char_length(name) between 1 and 120),
  type            text not null default 'Restaurant',
  location        text,
  tagline         text,
  website         text,
  instagram       text,
  voice           text default 'Warm & welcoming',
  audience        text,
  usp             text,
  primary_color   text default '#8b5cf6',
  secondary_color text default '#f59e0b',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------- Campaigns -------------------------------------------------
create table if not exists public.campaigns (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 160),
  goal        text not null default 'Grow awareness',
  status      text not null default 'Draft' check (status in ('Draft', 'Scheduled', 'Active', 'Completed')),
  platforms   text[] not null default '{Instagram}',
  start_date  date not null default current_date,
  end_date    date not null default current_date,
  budget      numeric(12, 2) not null default 0 check (budget >= 0),
  reach       integer not null default 0 check (reach >= 0),
  progress    integer not null default 0 check (progress between 0 and 100),
  created_at  timestamptz not null default now(),
  check (end_date >= start_date)
);
create index if not exists campaigns_owner_idx on public.campaigns (owner_id, created_at desc);

-- ---------- Posts (Content Calendar + Pending approvals) --------------
-- status 'Pending' = created by AI, waiting for the owner's approval.
create table if not exists public.posts (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title           text not null check (char_length(title) between 1 and 200),
  content         text,
  platform        text not null default 'Instagram' check (platform in ('Instagram', 'Facebook', 'TikTok', 'Google', 'WhatsApp')),
  status          text not null default 'Draft' check (status in ('Draft', 'Pending', 'Scheduled', 'Published')),
  scheduled_date  date not null default current_date,
  scheduled_time  time not null default '12:00',
  created_at      timestamptz not null default now()
);
create index if not exists posts_owner_date_idx on public.posts (owner_id, scheduled_date);

-- ---------- Media library (file details; the files live in Storage) ---
create table if not exists public.media (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null,
  type          text not null check (type in ('image', 'video')),
  tag           text not null default 'Uploads',
  size_bytes    bigint not null default 0,
  storage_path  text not null unique,
  created_at    timestamptz not null default now()
);
create index if not exists media_owner_idx on public.media (owner_id, created_at desc);

-- ---------- Keep businesses.updated_at fresh --------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists businesses_touch on public.businesses;
create trigger businesses_touch before update on public.businesses
  for each row execute function public.touch_updated_at();

-- ---------- Create a Brand Profile automatically on signup ------------
-- Uses the business name/type typed on the signup form.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.businesses (owner_id, name, type)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'business_name'), ''), 'My Business'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'business_type'), ''), 'Restaurant')
  )
  on conflict (owner_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security: owners only ---------------------------
alter table public.businesses enable row level security;
alter table public.campaigns  enable row level security;
alter table public.posts      enable row level security;
alter table public.media      enable row level security;

do $$
declare t text;
begin
  foreach t in array array['businesses', 'campaigns', 'posts', 'media'] loop
    execute format('drop policy if exists "Owners can read" on public.%I', t);
    execute format('drop policy if exists "Owners can insert" on public.%I', t);
    execute format('drop policy if exists "Owners can update" on public.%I', t);
    execute format('drop policy if exists "Owners can delete" on public.%I', t);
    execute format('create policy "Owners can read" on public.%I for select to authenticated using (owner_id = (select auth.uid()))', t);
    execute format('create policy "Owners can insert" on public.%I for insert to authenticated with check (owner_id = (select auth.uid()))', t);
    execute format('create policy "Owners can update" on public.%I for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()))', t);
    execute format('create policy "Owners can delete" on public.%I for delete to authenticated using (owner_id = (select auth.uid()))', t);
  end loop;
end $$;

-- ---------- Storage: private "media" bucket ---------------------------
-- Files are stored as <user id>/<file name>; users can only touch their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 52428800, array['image/*', 'video/*'])
on conflict (id) do nothing;

drop policy if exists "Media owners can read" on storage.objects;
drop policy if exists "Media owners can upload" on storage.objects;
drop policy if exists "Media owners can delete" on storage.objects;

create policy "Media owners can read" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Media owners can upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Media owners can delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- API access --------------------------------------------------
-- Newer Supabase projects may not expose new tables to the API automatically.
-- These grants make the tables reachable; Row Level Security above still
-- decides WHICH rows each user can see (logged-out visitors get nothing).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.businesses, public.campaigns, public.posts, public.media to authenticated;
