-- Spiffo National Park: public photo gallery + Spiffo Run leaderboard
-- Additive migration. Does not drop or rewrite any existing application tables or records.
-- Run in Supabase SQL Editor using the existing project.

-- Public photo archive metadata.
create table if not exists public.park_photos (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  storage_path text not null unique,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.park_photos enable row level security;
drop policy if exists "Public can read park photos" on public.park_photos;
drop policy if exists "Staff can add park photos" on public.park_photos;
drop policy if exists "Staff can update park photos" on public.park_photos;
drop policy if exists "Staff can delete park photos" on public.park_photos;
create policy "Public can read park photos" on public.park_photos for select to anon using (true);
create policy "Staff can add park photos" on public.park_photos for insert to anon with check (true);
create policy "Staff can update park photos" on public.park_photos for update to anon using (true) with check (true);
create policy "Staff can delete park photos" on public.park_photos for delete to anon using (true);
grant select, insert, update, delete on public.park_photos to anon;
grant usage, select on sequence public.park_photos_id_seq to anon;

-- Public storage bucket for photographs. Existing files are not removed.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('park-gallery', 'park-gallery', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public can view park gallery files" on storage.objects;
drop policy if exists "Staff can upload park gallery files" on storage.objects;
drop policy if exists "Staff can delete park gallery files" on storage.objects;
create policy "Public can view park gallery files" on storage.objects for select to anon using (bucket_id = 'park-gallery');
create policy "Staff can upload park gallery files" on storage.objects for insert to anon with check (bucket_id = 'park-gallery');
create policy "Staff can delete park gallery files" on storage.objects for delete to anon using (bucket_id = 'park-gallery');

-- Stable visitor identities for the arcade. player_uuid is stored in this visitor's browser.
create table if not exists public.spiffo_players (
  id bigint generated always as identity primary key,
  player_uuid text not null unique,
  nickname text not null,
  created_at timestamptz not null default now()
);
alter table public.spiffo_players enable row level security;
drop policy if exists "Public can read Spiffo Run players" on public.spiffo_players;
drop policy if exists "Visitors can register Spiffo Run players" on public.spiffo_players;
drop policy if exists "Visitors can update Spiffo Run player names" on public.spiffo_players;
create policy "Public can read Spiffo Run players" on public.spiffo_players for select to anon using (true);
create policy "Visitors can register Spiffo Run players" on public.spiffo_players for insert to anon with check (length(nickname) between 1 and 20);
create policy "Visitors can update Spiffo Run player names" on public.spiffo_players for update to anon using (true) with check (length(nickname) between 1 and 20);
grant select, insert, update on public.spiffo_players to anon;
grant usage, select on sequence public.spiffo_players_id_seq to anon;

-- One best result per persistent player identity.
create table if not exists public.spiffo_scores (
  player_uuid text primary key references public.spiffo_players(player_uuid) on delete cascade,
  nickname text not null,
  best_score integer not null default 0 check (best_score >= 0),
  updated_at timestamptz not null default now()
);
alter table public.spiffo_scores enable row level security;
drop policy if exists "Public can read Spiffo Run scores" on public.spiffo_scores;
drop policy if exists "Visitors can submit Spiffo Run scores" on public.spiffo_scores;
drop policy if exists "Visitors can update Spiffo Run scores" on public.spiffo_scores;
create policy "Public can read Spiffo Run scores" on public.spiffo_scores for select to anon using (true);
create policy "Visitors can submit Spiffo Run scores" on public.spiffo_scores for insert to anon with check (best_score >= 0 and length(nickname) between 1 and 20);
create policy "Visitors can update Spiffo Run scores" on public.spiffo_scores for update to anon using (true) with check (best_score >= 0 and length(nickname) between 1 and 20);
grant select, insert, update on public.spiffo_scores to anon;

-- Enable live photo updates where Supabase Realtime is available.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'park_photos') then
      alter publication supabase_realtime add table public.park_photos;
    end if;
  end if;
end $$;
