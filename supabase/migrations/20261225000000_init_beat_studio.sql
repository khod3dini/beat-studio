-- Beat Studio initial production schema, RLS policies, triggers, and private storage buckets.
-- Security rules:
--   * All exposed public tables have RLS enabled and least-privilege policies.
--   * Client cannot alter profiles.plan, storage_quota_bytes, storage_used_bytes, templates.forks_count, or subscriptions.
--   * SECURITY DEFINER helpers live in the non-exposed private schema with locked search_path.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Utility trigger: keep updated_at fresh
-- ---------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  avatar_path text check (avatar_path is null or char_length(avatar_path) <= 255),
  locale text not null default 'en' check (locale in ('en', 'fa')),
  plan text not null default 'free' check (plan in ('free', 'pro', 'studio')),
  storage_quota_bytes bigint not null default 262144000 check (storage_quota_bytes >= 0),
  storage_used_bytes bigint not null default 0 check (storage_used_bytes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled project' check (char_length(title) between 1 and 120),
  data jsonb not null check (pg_column_size(data) <= 2097152),
  thumb_path text check (thumb_path is null or char_length(thumb_path) <= 255),
  version integer not null default 1 check (version >= 1),
  is_public boolean not null default false,
  share_slug text unique check (share_slug is null or share_slug ~ '^[a-zA-Z0-9_-]{8,48}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index projects_owner_updated_idx
  on public.projects (owner_id, updated_at desc)
  where deleted_at is null;

create index projects_public_slug_idx
  on public.projects (share_slug)
  where is_public = true and deleted_at is null;

create trigger projects_updated_at
  before update on public.projects
  for each row execute function private.set_updated_at();

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  category text not null default 'custom' check (char_length(category) between 1 and 32),
  data jsonb not null check (pg_column_size(data) <= 1048576),
  thumb_path text check (thumb_path is null or char_length(thumb_path) <= 255),
  is_public boolean not null default false,
  share_slug text unique check (share_slug is null or share_slug ~ '^[a-zA-Z0-9_-]{8,48}$'),
  forks_count integer not null default 0 check (forks_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index templates_owner_created_idx on public.templates (owner_id, created_at desc);
create index templates_public_cat_idx on public.templates (category, created_at desc) where is_public = true;

create trigger templates_updated_at
  before update on public.templates
  for each row execute function private.set_updated_at();

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  mid text not null check (char_length(mid) between 1 and 80),
  kind text not null check (kind in ('audio', 'video', 'image', 'cover', 'midi')),
  mime_type text not null check (char_length(mime_type) between 1 and 120),
  storage_provider text not null default 'supabase' check (storage_provider in ('supabase', 'r2')),
  object_key text not null unique check (char_length(object_key) between 1 and 512),
  size_bytes bigint not null check (size_bytes >= 0 and size_bytes <= 104857600),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  unique (owner_id, sha256)
);

create index media_assets_owner_created_idx on public.media_assets (owner_id, created_at desc);
create index media_assets_owner_mid_idx on public.media_assets (owner_id, mid);

create table public.project_media (
  project_id uuid not null references public.projects(id) on delete cascade,
  asset_id uuid not null references public.media_assets(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, asset_id)
);

create index project_media_asset_idx on public.project_media (asset_id);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  category text not null check (category in ('bug', 'feature', 'other')),
  message text not null check (char_length(message) between 5 and 2000),
  diagnostics jsonb check (diagnostics is null or pg_column_size(diagnostics) <= 16384),
  created_at timestamptz not null default now()
);

create index feedback_created_idx on public.feedback (created_at desc);
create index feedback_user_id_idx on public.feedback (user_id) where user_id is not null;

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  provider text check (provider is null or provider in ('stripe', 'paddle', 'lemonsqueezy', 'zarinpal')),
  provider_customer_id text,
  provider_sub_id text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'studio')),
  status text not null default 'inactive' check (status in ('inactive', 'trialing', 'active', 'past_due', 'canceled')),
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Server-side Triggers (profiles auto-create, quota enforcement, share slugs)
-- ---------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := left(coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, ''), '@', 1),
    'Creator'
  ), 80);

  insert into public.profiles (id, display_name)
  values (new.id, coalesce(v_name, 'Creator'))
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.check_storage_quota()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quota bigint;
  v_used bigint;
begin
  select storage_quota_bytes, storage_used_bytes
    into v_quota, v_used
  from public.profiles
  where id = new.owner_id
  for update;

  if v_quota is null then
    raise exception 'profile_not_found';
  end if;

  if v_used + new.size_bytes > v_quota then
    raise exception 'storage_quota_exceeded';
  end if;

  return new;
end;
$$;

create trigger media_assets_check_quota
  before insert on public.media_assets
  for each row execute function private.check_storage_quota();

create or replace function private.sync_profile_storage_usage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.profiles
       set storage_used_bytes = greatest(0, storage_used_bytes + new.size_bytes)
     where id = new.owner_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.profiles
       set storage_used_bytes = greatest(0, storage_used_bytes - old.size_bytes)
     where id = old.owner_id;
    return old;
  elsif tg_op = 'UPDATE' then
    if old.owner_id = new.owner_id then
      update public.profiles
         set storage_used_bytes = greatest(0, storage_used_bytes + (new.size_bytes - old.size_bytes))
       where id = new.owner_id;
    else
      update public.profiles
         set storage_used_bytes = greatest(0, storage_used_bytes - old.size_bytes)
       where id = old.owner_id;
      update public.profiles
         set storage_used_bytes = greatest(0, storage_used_bytes + new.size_bytes)
       where id = new.owner_id;
    end if;
    return new;
  end if;
  return null;
end;
$$;

create trigger media_assets_sync_usage
  after insert or update or delete on public.media_assets
  for each row execute function private.sync_profile_storage_usage();

-- Limit free plan cloud projects count (generous 50 for free beta)
create or replace function private.check_project_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan text;
  v_count bigint;
  v_limit bigint;
begin
  select plan into v_plan from public.profiles where id = new.owner_id;
  v_limit := case v_plan when 'studio' then 2000 when 'pro' then 500 else 50 end;
  select count(*) into v_count from public.projects where owner_id = new.owner_id and deleted_at is null;
  if v_count >= v_limit then
    raise exception 'project_limit_exceeded';
  end if;
  return new;
end;
$$;

create trigger projects_check_limit
  before insert on public.projects
  for each row execute function private.check_project_limit();

-- Auto-generate CSPRNG share slug when is_public becomes true
create or replace function private.ensure_share_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_public = true and (new.share_slug is null or new.share_slug = '') then
    new.share_slug := replace(replace(encode(extensions.gen_random_bytes(12), 'base64'), '+', '-'), '/', '_');
    new.share_slug := rtrim(new.share_slug, '=');
  end if;
  return new;
end;
$$;

create trigger projects_ensure_share_slug
  before insert or update on public.projects
  for each row execute function private.ensure_share_slug();

create trigger templates_ensure_share_slug
  before insert or update on public.templates
  for each row execute function private.ensure_share_slug();

-- ---------------------------------------------------------------------------
-- Safe RPC Functions (explicit privilege checks + minimal public exposure)
-- ---------------------------------------------------------------------------
create or replace function private.read_shared_project(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_res jsonb;
begin
  if p_slug is null or p_slug !~ '^[a-zA-Z0-9_-]{8,48}$' then
    return null;
  end if;

  select jsonb_build_object(
    'id', p.id,
    'title', p.title,
    'data', p.data,
    'thumb_path', p.thumb_path,
    'share_slug', p.share_slug,
    'updated_at', p.updated_at,
    'author_name', coalesce(nullif(pr.display_name, ''), 'Beat Studio Creator'),
    'assets', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', ma.id,
        'mid', ma.mid,
        'kind', ma.kind,
        'mime_type', ma.mime_type,
        'storage_provider', ma.storage_provider,
        'size_bytes', ma.size_bytes
      ))
      from public.project_media pm
      join public.media_assets ma on ma.id = pm.asset_id
      where pm.project_id = p.id
    ), '[]'::jsonb)
  ) into v_res
  from public.projects p
  left join public.profiles pr on pr.id = p.owner_id
  where p.share_slug = p_slug
    and p.is_public = true
    and p.deleted_at is null;

  return v_res;
end;
$$;

-- Public wrapper calling private helper (avoids exposing owner_id or listing projects)
create or replace function public.get_shared_project(p_slug text)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.read_shared_project(p_slug);
$$;

-- Orphan-safe project deletion returning storage objects to purge
create or replace function public.delete_project_and_orphans(p_project_id uuid)
returns table (asset_id uuid, storage_provider text, object_key text)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_asset_ids uuid[];
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  -- Confirm ownership and capture linked assets
  select array_agg(pm.asset_id) into v_asset_ids
  from public.project_media pm
  join public.projects p on p.id = pm.project_id
  where p.id = p_project_id and p.owner_id = v_uid;

  delete from public.projects
  where id = p_project_id and owner_id = v_uid;

  if not found then
    return;
  end if;

  if v_asset_ids is null or array_length(v_asset_ids, 1) is null then
    return;
  end if;

  return query
  with orphans as (
    select ma.id
    from public.media_assets ma
    where ma.owner_id = v_uid
      and ma.id = any(v_asset_ids)
      and not exists (
        select 1 from public.project_media pm where pm.asset_id = ma.id
      )
  )
  delete from public.media_assets ma
  using orphans o
  where ma.id = o.id and ma.owner_id = v_uid
  returning ma.id, ma.storage_provider, ma.object_key;
end;
$$;

-- Safe fork counter increment for public templates
create or replace function private.bump_template_fork(p_template_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.templates
     set forks_count = forks_count + 1
   where id = p_template_id and is_public = true;
$$;

create or replace function public.increment_template_forks(p_template_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.bump_template_fork(p_template_id);
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.templates enable row level security;
alter table public.media_assets enable row level security;
alter table public.project_media enable row level security;
alter table public.feedback enable row level security;
alter table public.subscriptions enable row level security;

-- Column-level privileges (defense-in-depth beyond RLS)
revoke all on public.profiles, public.projects, public.templates, public.media_assets, public.project_media, public.feedback, public.subscriptions from public, anon, authenticated;

-- profiles: owner reads own row, updates only safe columns
grant select on public.profiles to authenticated;
grant update (display_name, avatar_path, locale) on public.profiles to authenticated;

create policy profiles_select_own on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- projects: owner CRUD; public reads go exclusively through get_shared_project(slug)
grant select, insert, update, delete on public.projects to authenticated;

create policy projects_select_own on public.projects
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy projects_insert_own on public.projects
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy projects_update_own on public.projects
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy projects_delete_own on public.projects
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- templates: owner CRUD + anyone reads public templates; forks_count non-editable by client
grant select on public.templates to anon, authenticated;
grant insert (owner_id, title, category, data, thumb_path, is_public) on public.templates to authenticated;
grant update (title, category, data, thumb_path, is_public) on public.templates to authenticated;
grant delete on public.templates to authenticated;

create policy templates_select_public_or_own on public.templates
  for select to anon, authenticated
  using (is_public = true or (select auth.uid()) = owner_id);

create policy templates_insert_own on public.templates
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy templates_update_own on public.templates
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy templates_delete_own on public.templates
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- media_assets: owner-only CRUD
grant select, insert, delete on public.media_assets to authenticated;

create policy media_assets_select_own on public.media_assets
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy media_assets_insert_own on public.media_assets
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy media_assets_delete_own on public.media_assets
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- project_media: owner must own BOTH project and asset
grant select, insert, delete on public.project_media to authenticated;

create policy project_media_select_own on public.project_media
  for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));

create policy project_media_insert_own on public.project_media
  for insert to authenticated
  with check (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid()))
    and exists (select 1 from public.media_assets ma where ma.id = asset_id and ma.owner_id = (select auth.uid()))
  );

create policy project_media_delete_own on public.project_media
  for delete to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));

-- feedback: authenticated users can INSERT only; no client SELECT/UPDATE/DELETE
grant insert (user_id, category, message, diagnostics) on public.feedback to authenticated;

create policy feedback_insert_own on public.feedback
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- subscriptions: owner SELECT only; writes exclusively via service_role webhook
grant select on public.subscriptions to authenticated;

create policy subscriptions_select_own on public.subscriptions
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Function execute grants
revoke execute on function public.get_shared_project(text) from public;
grant execute on function public.get_shared_project(text) to anon, authenticated;

revoke execute on function public.delete_project_and_orphans(uuid) from public, anon;
grant execute on function public.delete_project_and_orphans(uuid) to authenticated;

revoke execute on function public.increment_template_forks(uuid) from public;
grant execute on function public.increment_template_forks(uuid) to anon, authenticated;

-- Restrict private schema functions: revoke default PUBLIC execute on trigger helpers
revoke execute on function private.set_updated_at() from public, anon, authenticated;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
revoke execute on function private.check_storage_quota() from public, anon, authenticated;
revoke execute on function private.sync_profile_storage_usage() from public, anon, authenticated;
revoke execute on function private.check_project_limit() from public, anon, authenticated;
revoke execute on function private.ensure_share_slug() from public, anon, authenticated;
revoke execute on function private.read_shared_project(text) from public;
revoke execute on function private.bump_template_fork(uuid) from public;

grant usage on schema private to anon, authenticated;
grant execute on function private.read_shared_project(text) to anon, authenticated;
grant execute on function private.bump_template_fork(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Private Storage Buckets & Policies
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('user-media', 'user-media', false, 52428800, array[
    'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/flac', 'audio/webm',
    'audio/midi', 'audio/x-midi', 'application/octet-stream',
    'video/mp4', 'video/webm', 'video/quicktime',
    'image/png', 'image/jpeg', 'image/webp', 'image/gif'
  ]),
  ('thumbs', 'thumbs', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy bs_storage_select_own on storage.objects
  for select to authenticated
  using (bucket_id in ('user-media', 'thumbs') and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy bs_storage_insert_own on storage.objects
  for insert to authenticated
  with check (bucket_id in ('user-media', 'thumbs') and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy bs_storage_update_own on storage.objects
  for update to authenticated
  using (bucket_id in ('user-media', 'thumbs') and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id in ('user-media', 'thumbs') and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy bs_storage_delete_own on storage.objects
  for delete to authenticated
  using (bucket_id in ('user-media', 'thumbs') and (storage.foldername(name))[1] = (select auth.uid())::text);
