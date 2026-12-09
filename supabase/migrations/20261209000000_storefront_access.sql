begin;

-- Run after creating the four content tables in the KisanMitra project.
alter table public.shorts_videos enable row level security;
alter table public.farmer_stories enable row level security;
alter table public.women_stories enable row level security;
alter table public.women_pilot_stats enable row level security;

revoke all on public.shorts_videos, public.farmer_stories, public.women_stories,
  public.women_pilot_stats from anon, authenticated;
grant select on public.shorts_videos, public.farmer_stories, public.women_stories,
  public.women_pilot_stats to anon, authenticated;
grant insert, update, delete on public.shorts_videos, public.farmer_stories,
  public.women_stories to authenticated;
grant update on public.women_pilot_stats to authenticated;

-- Replace the supplied policies, which treated every signed-in account as an admin.
drop policy if exists "Public read active shorts" on public.shorts_videos;
drop policy if exists "Public read active farmer stories" on public.farmer_stories;
drop policy if exists "Public read active women stories" on public.women_stories;
drop policy if exists "Public read women stats" on public.women_pilot_stats;
drop policy if exists "Admin full access shorts" on public.shorts_videos;
drop policy if exists "Admin full access farmers" on public.farmer_stories;
drop policy if exists "Admin full access women" on public.women_stories;
drop policy if exists "Admin update women stats" on public.women_pilot_stats;

create policy "Public read active shorts" on public.shorts_videos
  for select to anon, authenticated using (is_active is true);
create policy "Public read active farmer stories" on public.farmer_stories
  for select to anon, authenticated using (is_active is true);
create policy "Public read active women stories" on public.women_stories
  for select to anon, authenticated using (is_active is true);
create policy "Public read women stats" on public.women_pilot_stats
  for select to anon, authenticated using (id = 1);

create policy "Admin full access shorts" on public.shorts_videos
  for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true');
create policy "Admin full access farmers" on public.farmer_stories
  for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true');
create policy "Admin full access women" on public.women_stories
  for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true');
create policy "Admin update women stats" on public.women_pilot_stats
  for update to authenticated
  using (id = 1 and (select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true')
  with check (id = 1 and (select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true');

-- Public bucket URLs serve the pictures. Only admins need object-list access.
drop policy if exists "Public view kisanmitra media" on storage.objects;
drop policy if exists "Admin upload kisanmitra media" on storage.objects;
drop policy if exists "Admin update kisanmitra media" on storage.objects;
drop policy if exists "Admin delete kisanmitra media" on storage.objects;
drop policy if exists "Admin list kisanmitra media" on storage.objects;

create policy "Admin list kisanmitra media" on storage.objects
  for select to authenticated using (
    bucket_id = 'kisanmitra-media' and (storage.foldername(name))[1] in ('farmers', 'women')
    and (select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true'
  );
create policy "Admin upload kisanmitra media" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'kisanmitra-media' and (storage.foldername(name))[1] in ('farmers', 'women')
    and (select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true'
  );
create policy "Admin delete kisanmitra media" on storage.objects
  for delete to authenticated using (
    bucket_id = 'kisanmitra-media' and (storage.foldername(name))[1] in ('farmers', 'women')
    and (select auth.jwt()) -> 'app_metadata' ->> 'kisanmitra_admin' = 'true'
  );

commit;
