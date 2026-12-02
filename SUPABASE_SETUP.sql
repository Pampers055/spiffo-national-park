-- Spiffo National Park: new public status + announcements modules
-- Run once in Supabase SQL Editor. Existing tables are not modified.

create table if not exists public.park_status (
  id text primary key,
  label text not null,
  is_open boolean not null default true,
  note text default '',
  updated_at timestamptz not null default now()
);

alter table public.park_status enable row level security;
drop policy if exists "Public can read park status" on public.park_status;
drop policy if exists "Staff can insert park status" on public.park_status;
drop policy if exists "Staff can update park status" on public.park_status;
create policy "Public can read park status" on public.park_status for select to anon using (true);
create policy "Staff can insert park status" on public.park_status for insert to anon with check (true);
create policy "Staff can update park status" on public.park_status for update to anon using (true) with check (true);
grant usage on schema public to anon;
grant select, insert, update on public.park_status to anon;

insert into public.park_status (id, label, is_open, note) values
  ('main-entrance', 'Главный вход', true, 'Обычный режим работы'),
  ('ranger-station', 'Станция рейнджеров', true, 'Обычный режим работы'),
  ('tower-one', 'Смотровая вышка № 1', true, 'Обычный режим работы'),
  ('tower-two', 'Смотровая вышка № 2', true, 'Обычный режим работы'),
  ('picnic-area', 'Пикниковая площадка', true, 'Обычный режим работы'),
  ('north-trail', 'Северная тропа', true, 'Обычный режим работы'),
  ('lakeside-trail', 'Озёрная тропа', true, 'Обычный режим работы')
on conflict (id) do nothing;

create table if not exists public.park_announcements (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null default 'ОБЪЯВЛЕНИЕ',
  body text not null,
  notice_date date not null default current_date,
  published boolean not null default true,
  internal boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.park_announcements enable row level security;
drop policy if exists "Public and staff can read park announcements" on public.park_announcements;
drop policy if exists "Staff can create park announcements" on public.park_announcements;
drop policy if exists "Staff can update park announcements" on public.park_announcements;
drop policy if exists "Staff can delete park announcements" on public.park_announcements;
create policy "Public and staff can read park announcements" on public.park_announcements for select to anon using (true);
create policy "Staff can create park announcements" on public.park_announcements for insert to anon with check (true);
create policy "Staff can update park announcements" on public.park_announcements for update to anon using (true) with check (true);
create policy "Staff can delete park announcements" on public.park_announcements for delete to anon using (true);
grant select, insert, update, delete on public.park_announcements to anon;
grant usage, select on sequence public.park_announcements_id_seq to anon;

-- Enable live updates on the public page when Supabase Realtime is available.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'park_status') then
    alter publication supabase_realtime add table public.park_status;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'park_announcements') then
    alter publication supabase_realtime add table public.park_announcements;
  end if;
  end if;
end $$;
