-- SPNP: public review queue + password-protected terminal moderation
-- Run once in Supabase SQL Editor. The terminal password is stored as a SHA-256 hash.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.spnp_admin_settings (
  id integer primary key default 1 check (id = 1),
  password_sha256 text not null,
  updated_at timestamptz not null default now()
);

insert into public.spnp_admin_settings (id, password_sha256)
values (1, '26033a6f82b13e5aed35d9fe4b68008cd9a6fb90aac241fab7c8bf20da6455ba')
on conflict (id) do nothing;

alter table public.spnp_admin_settings enable row level security;
revoke all on public.spnp_admin_settings from public, anon, authenticated;

create or replace function public.spnp_admin_password_ok(_password text)
returns boolean
language sql
security definer
set search_path = public, extensions, pg_temp
as $$
  select exists (
    select 1
    from public.spnp_admin_settings s
    where s.id = 1
      and s.password_sha256 = encode(extensions.digest(coalesce(_password, ''), 'sha256'), 'hex')
  );
$$;
revoke all on function public.spnp_admin_password_ok(text) from public, anon, authenticated;

create or replace function public.spnp_admin_verify(_password text)
returns boolean
language sql
security definer
set search_path = public, extensions, pg_temp
as $$
  select public.spnp_admin_password_ok(_password);
$$;
grant execute on function public.spnp_admin_verify(text) to anon, authenticated;

alter table public.visitor_reviews
  add column if not exists status text not null default 'pending';

do $$
declare p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'visitor_reviews'
  loop
    execute format('drop policy if exists %I on public.visitor_reviews', p.policyname);
  end loop;
end $$;

alter table public.visitor_reviews enable row level security;

create policy spnp_public_read_published_reviews
on public.visitor_reviews
for select
to anon, authenticated
using (status = 'published');

create policy spnp_public_submit_pending_reviews
on public.visitor_reviews
for insert
to anon, authenticated
with check (
  status = 'pending'
  and length(trim(nickname)) between 1 and 24
  and length(trim(review)) between 1 and 500
  and rating between 1 and 5
);

grant select, insert on public.visitor_reviews to anon, authenticated;
revoke update, delete on public.visitor_reviews from anon, authenticated;

create or replace function public.spnp_admin_list_reviews(_password text)
returns table (
  id bigint,
  nickname text,
  rating integer,
  review text,
  avatar text,
  created_at timestamptz,
  status text
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  if not public.spnp_admin_password_ok(_password) then
    raise exception 'Access denied';
  end if;
  return query
    select r.id, r.nickname, r.rating, r.review, r.avatar, r.created_at, r.status
    from public.visitor_reviews r
    order by r.created_at desc;
end;
$$;

create or replace function public.spnp_admin_set_review_status(
  _password text,
  _review_id bigint,
  _status text
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  if not public.spnp_admin_password_ok(_password) then
    raise exception 'Access denied';
  end if;
  if _status not in ('pending', 'published', 'hidden', 'rejected') then
    raise exception 'Invalid review status';
  end if;
  update public.visitor_reviews set status = _status where id = _review_id;
  return found;
end;
$$;

create or replace function public.spnp_admin_delete_review(_password text, _review_id bigint)
returns boolean
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  if not public.spnp_admin_password_ok(_password) then
    raise exception 'Access denied';
  end if;
  delete from public.visitor_reviews where id = _review_id;
  return found;
end;
$$;

create or replace function public.spnp_admin_list_profiles(_password text)
returns table (
  id bigint,
  profile_id text,
  first_name text,
  last_name text,
  position text,
  employee_id text,
  employment_date text,
  assigned_location text,
  photo_url text
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  if not public.spnp_admin_password_ok(_password) then
    raise exception 'Access denied';
  end if;
  return query
    select p.id, p.profile_id, p.first_name, p.last_name, p.position,
           p.employee_id, p.employment_date::text, p.assigned_location, p.photo_url
    from public.staff_profiles p
    order by p.last_name nulls last, p.first_name nulls last;
end;
$$;

create or replace function public.spnp_admin_delete_profile(_password text, _profile_id bigint)
returns boolean
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  if not public.spnp_admin_password_ok(_password) then
    raise exception 'Access denied';
  end if;
  delete from public.staff_profiles where id = _profile_id;
  return found;
end;
$$;

create or replace function public.spnp_admin_list_players(_password text)
returns table (
  player_uuid uuid,
  nickname text,
  best_score integer
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  if not public.spnp_admin_password_ok(_password) then
    raise exception 'Access denied';
  end if;
  return query
    select p.player_uuid, p.nickname, coalesce(s.best_score, 0)::integer
    from public.spiffo_players p
    left join public.spiffo_scores s on s.player_uuid = p.player_uuid
    order by coalesce(s.best_score, 0) desc, p.nickname;
end;
$$;

create or replace function public.spnp_admin_delete_player(_password text, _player_uuid uuid)
returns boolean
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
begin
  if not public.spnp_admin_password_ok(_password) then
    raise exception 'Access denied';
  end if;
  delete from public.spiffo_scores where player_uuid = _player_uuid;
  delete from public.spiffo_players where player_uuid = _player_uuid;
  return found;
end;
$$;

grant execute on function public.spnp_admin_list_reviews(text) to anon, authenticated;
grant execute on function public.spnp_admin_set_review_status(text, bigint, text) to anon, authenticated;
grant execute on function public.spnp_admin_delete_review(text, bigint) to anon, authenticated;
grant execute on function public.spnp_admin_list_profiles(text) to anon, authenticated;
grant execute on function public.spnp_admin_delete_profile(text, bigint) to anon, authenticated;
grant execute on function public.spnp_admin_list_players(text) to anon, authenticated;
grant execute on function public.spnp_admin_delete_player(text, uuid) to anon, authenticated;


-- Public staff directory stays readable. Writes go through an owner-token RPC
-- because the terminal no longer asks visitors to sign in with email.
do $$
declare p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'staff_profiles'
  loop
    execute format('drop policy if exists %I on public.staff_profiles', p.policyname);
  end loop;
end $$;

alter table public.staff_profiles enable row level security;

create policy spnp_public_read_staff_profiles
on public.staff_profiles
for select
to anon, authenticated
using (true);

grant select on public.staff_profiles to anon, authenticated;
revoke insert, update, delete on public.staff_profiles from anon, authenticated;

create or replace function public.spnp_save_staff_profile(
  _owner_id text,
  _profile_id bigint,
  _profile jsonb
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_id bigint;
begin
  if _owner_id is null or length(_owner_id) < 20 then
    raise exception 'Invalid profile owner token';
  end if;

  if _profile_id is not null then
    update public.staff_profiles
    set
      first_name = _profile->>'first_name',
      last_name = _profile->>'last_name',
      date_of_birth = nullif(_profile->>'date_of_birth', '')::date,
      position = _profile->>'position',
      employee_id = _profile->>'employee_id',
      blood_type = _profile->>'blood_type',
      employment_date = nullif(_profile->>'employment_date', '')::date,
      assigned_location = _profile->>'assigned_location',
      personal_notes = _profile->>'personal_notes',
      photo_url = _profile->>'photo_url',
      updated_at = now()
    where id = _profile_id and owner_id = _owner_id;
    return found;
  end if;

  select id into target_id
  from public.staff_profiles
  where owner_id = _owner_id
  order by id
  limit 1;

  if target_id is not null then
    update public.staff_profiles
    set
      first_name = _profile->>'first_name',
      last_name = _profile->>'last_name',
      date_of_birth = nullif(_profile->>'date_of_birth', '')::date,
      position = _profile->>'position',
      employee_id = _profile->>'employee_id',
      blood_type = _profile->>'blood_type',
      employment_date = nullif(_profile->>'employment_date', '')::date,
      assigned_location = _profile->>'assigned_location',
      personal_notes = _profile->>'personal_notes',
      photo_url = _profile->>'photo_url',
      updated_at = now()
    where id = target_id;
    return true;
  end if;

  insert into public.staff_profiles (
    profile_id, owner_id, first_name, last_name, date_of_birth,
    position, employee_id, blood_type, employment_date,
    assigned_location, personal_notes, photo_url, created_at, updated_at
  ) values (
    coalesce(nullif(_profile->>'profile_id', ''), 'FILE-' || floor(extract(epoch from now()) * 1000)::bigint::text),
    _owner_id,
    _profile->>'first_name',
    _profile->>'last_name',
    nullif(_profile->>'date_of_birth', '')::date,
    _profile->>'position',
    _profile->>'employee_id',
    _profile->>'blood_type',
    nullif(_profile->>'employment_date', '')::date,
    _profile->>'assigned_location',
    _profile->>'personal_notes',
    _profile->>'photo_url',
    now(),
    now()
  );
  return true;
end;
$$;

grant execute on function public.spnp_save_staff_profile(text, bigint, jsonb) to anon, authenticated;
