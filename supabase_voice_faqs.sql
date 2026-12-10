begin;

create table if not exists public.voice_faqs (
  id smallint primary key check (id between 1 and 4),
  display_order smallint not null check (display_order between 1 and 4),
  question_en text not null check (length(trim(question_en)) between 1 and 160),
  question_or text not null check (length(trim(question_or)) between 1 and 160),
  answer_en text not null check (length(trim(answer_en)) between 1 and 800),
  answer_or text not null check (length(trim(answer_or)) between 1 and 800),
  audio_url text,
  constraint voice_faqs_order_key unique (display_order) deferrable initially deferred
);

insert into public.voice_faqs (id, display_order, question_en, question_or, answer_en, answer_or) values
  (1, 1, 'What is Amrit-Hive?', 'ଅମୃତ-ହାଇଭ୍ କ’ଣ?',
    'Amrit-Hive is Sonakhi’s student project. Its honeycomb seed pods use fruit peels and Beejamrit to help hold moisture around seeds.',
    'ଅମୃତ-ହାଇଭ୍ ସୋନାକ୍ଷୀଙ୍କ ଛାତ୍ରୀ ପ୍ରକଳ୍ପ। ଫଳ ଚୋପା ଓ ବୀଜାମୃତରୁ ତିଆରି ମହୁଫେଣା ପଡ୍ ବିହନ ପାଖରେ ଆର୍ଦ୍ରତା ଧରି ରଖିବାରେ ସାହାଯ୍ୟ କରେ।'),
  (2, 2, 'Cost for 1 acre?', 'ଏକର ପ୍ରତି ଖର୍ଚ୍ଚ କେତେ?',
    'The student project estimates ₹239 in materials for one acre of moong. Use the Kisan Field Calculator to estimate larger areas.',
    'ପ୍ରକଳ୍ପର ହିସାବରେ ଏକ ଏକର ମୁଗ ପାଇଁ ସାମଗ୍ରୀ ଖର୍ଚ୍ଚ ପ୍ରାୟ ₹୨୩୯। ଅଧିକ ଜମି ପାଇଁ କ୍ଷେତ କ୍ୟାଲକୁଲେଟରରେ ହିସାବ କରନ୍ତୁ।'),
  (3, 3, 'How to use the pods?', 'ମଞ୍ଜି ପଡ୍ କିପରି ବ୍ୟବହାର କରିବେ?',
    'Plant the trial seed pod in prepared soil at the sowing depth for that seed. Water it at planting and check soil moisture as it grows.',
    'ବିହନ ପାଇଁ ଯେତିକି ଗଭୀରତା ଦରକାର, ପ୍ରସ୍ତୁତ ମାଟିରେ ପଡ୍‌କୁ ସେତିକି ଗଭୀରରେ ପୋତନ୍ତୁ। ପୋତିବା ବେଳେ ପାଣି ଦିଅନ୍ତୁ ଓ ପରେ ମାଟିର ଆର୍ଦ୍ରତା ଦେଖନ୍ତୁ।'),
  (4, 4, 'How can village women earn?', 'ଗାଁ ମହିଳାମାନେ କିପରି ରୋଜଗାର କରିବେ?',
    'The planned program helps women and SHGs learn to make and pack 18-pod boxes at home. Register in Women Creators if your group is interested.',
    'ଯୋଜନା ଅନୁସାରେ ମହିଳା ଓ ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ ଘରେ ୧୮ଟି ପଡ୍‌ର ବାକ୍ସ ତିଆରି ଓ ପ୍ୟାକ୍ କରିବା ଶିଖିବେ। ଆଗ୍ରହ ଥିଲେ ମହିଳା ଉଦ୍ୟୋଗୀ ବିଭାଗରେ ନାଁ ଦିଅନ୍ତୁ।')
on conflict (id) do nothing;

alter table public.voice_faqs enable row level security;
revoke all on public.voice_faqs from public, anon, authenticated;
grant select on public.voice_faqs to anon, authenticated;
grant update on public.voice_faqs to authenticated;

drop policy if exists kisan_voice_public_read on public.voice_faqs;
create policy kisan_voice_public_read on public.voice_faqs for select to anon, authenticated using (true);
drop policy if exists kisan_voice_admin_update on public.voice_faqs;
create policy kisan_voice_admin_update on public.voice_faqs for update to authenticated
  using ((select auth.jwt()) -> 'app_metadata' -> 'kisanmitra_admin' = 'true'::jsonb)
  with check ((select auth.jwt()) -> 'app_metadata' -> 'kisanmitra_admin' = 'true'::jsonb);

-- The invoker's RLS policies still apply. An order change swaps two slots in the same transaction.
create or replace function public.save_voice_faq(
  slot_id smallint, new_order smallint, q_en text, q_or text, a_en text, a_or text, new_audio text default null
) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  old_order smallint;
  previous_audio text;
begin
  if ((select auth.jwt()) -> 'app_metadata' -> 'kisanmitra_admin') is distinct from 'true'::jsonb then
    raise insufficient_privilege using message = 'KisanMitra admin access is required';
  end if;
  lock table public.voice_faqs in share row exclusive mode;
  select display_order, audio_url into strict old_order, previous_audio from public.voice_faqs where id = slot_id;
  if old_order <> new_order then
    update public.voice_faqs set display_order = old_order where display_order = new_order;
  end if;
  update public.voice_faqs set display_order = new_order, question_en = trim(q_en), question_or = trim(q_or),
    answer_en = trim(a_en), answer_or = trim(a_or), audio_url = coalesce(new_audio, previous_audio)
    where id = slot_id;
  return previous_audio;
end;
$$;
revoke all on function public.save_voice_faq(smallint, smallint, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.save_voice_faq(smallint, smallint, text, text, text, text, text) to authenticated;

-- Public audio delivery. Only KisanMitra admins can list, upload, or remove files in this bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice-notes', 'voice-notes', true, 5242880,
  array['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists kisan_voice_admin_objects_read on storage.objects;
create policy kisan_voice_admin_objects_read on storage.objects for select to authenticated
  using (bucket_id = 'voice-notes' and (select auth.jwt()) -> 'app_metadata' -> 'kisanmitra_admin' = 'true'::jsonb);
drop policy if exists kisan_voice_admin_objects_insert on storage.objects;
create policy kisan_voice_admin_objects_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'voice-notes' and (select auth.jwt()) -> 'app_metadata' -> 'kisanmitra_admin' = 'true'::jsonb);
drop policy if exists kisan_voice_admin_objects_delete on storage.objects;
create policy kisan_voice_admin_objects_delete on storage.objects for delete to authenticated
  using (bucket_id = 'voice-notes' and (select auth.jwt()) -> 'app_metadata' -> 'kisanmitra_admin' = 'true'::jsonb);

notify pgrst, 'reload schema';
commit;
