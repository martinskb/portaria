-- Foto de perfil: bucket privado "avatares", um arquivo por pessoa ({id}.jpg). Pode rodar mais de uma vez.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', false, 512000, array['image/jpeg'])
on conflict (id) do update set file_size_limit = 512000, allowed_mime_types = array['image/jpeg'];
drop policy if exists "avatar le" on storage.objects;
drop policy if exists "avatar envia" on storage.objects;
drop policy if exists "avatar troca" on storage.objects;
drop policy if exists "avatar apaga" on storage.objects;
create policy "avatar le" on storage.objects for select to authenticated using (bucket_id = 'avatares');
create policy "avatar envia" on storage.objects for insert to authenticated with check (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg');
create policy "avatar troca" on storage.objects for update to authenticated using (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg') with check (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg');
create policy "avatar apaga" on storage.objects for delete to authenticated using (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg');
