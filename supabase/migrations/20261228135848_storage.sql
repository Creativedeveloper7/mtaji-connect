-- File storage: public candidate photos, private evidence.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('candidate-photos', 'candidate-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('evidence', 'evidence', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

create policy "staff add candidate photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'candidate-photos' and (select private.has_role('admin')));
create policy "staff remove candidate photos" on storage.objects for delete to authenticated
  using (bucket_id = 'candidate-photos' and (select private.has_role('admin')));

-- Evidence files live in a folder named after the sender's user id.
create policy "send evidence" on storage.objects for insert to authenticated with check (
  bucket_id = 'evidence' and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.is_verified())
);
create policy "read own evidence or review" on storage.objects for select to authenticated using (
  (bucket_id = 'evidence'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.has_role('reviewer'))))
  or (bucket_id = 'candidate-photos' and (select private.has_role('admin')))
);
