-- Staff tools for the admin dashboard, public like counts, evidence withdrawal, and the first two candidates.

-- Likes ------------------------------------------------------------------------------------------

alter table public.polls add column likes integer not null default 0;
alter table public.candidate_updates add column likes integer not null default 0;
alter table public.comments add column likes integer not null default 0;
grant select (likes) on public.comments to anon, authenticated;

-- Column lists, so nobody can write a like count, staff and channel managers included.
revoke insert, update on public.polls, public.candidate_updates from authenticated;
grant insert (race_id, opens_at, closes_at), update (opens_at, closes_at) on public.polls to authenticated;
grant insert (candidate_id, kind, title, body, source_url, happens_at),
  update (kind, title, body, source_url, happens_at) on public.candidate_updates to authenticated;

create function private.tally_like() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  r public.reactions := case when tg_op = 'DELETE' then old else new end;
  step int := case when tg_op = 'DELETE' then -1 else 1 end;
begin
  if r.kind = 'like' then
    update public.polls set likes = likes + step where id = r.poll_id;
    update public.candidate_updates set likes = likes + step where id = r.update_id;
    update public.comments set likes = likes + step where id = r.comment_id;
  end if;
  return null;
end $$;
revoke all on function private.tally_like() from public;
create trigger tally_like after insert or delete on public.reactions
  for each row execute function private.tally_like();

-- Evidence can be withdrawn until it has been reviewed ----------------------------------------------

grant delete on public.evidence to authenticated;
create policy "withdraw" on public.evidence for delete to authenticated
  using ((select auth.uid()) = user_id and status = 'pending');
create policy "remove withdrawn evidence" on storage.objects for delete to authenticated using (
  bucket_id = 'evidence' and (storage.foldername(name))[1] = (select auth.uid())::text
  and not exists (select 1 from public.evidence e where e.file_path = name)
);

-- Staff ----------------------------------------------------------------------------------------------
-- The working parts are in the private schema and check the caller's role. The public ones only pass calls on.

create function private.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select s.role from private.staff s where s.user_id = (select auth.uid());
$$;

create function private.staff_list() returns table (user_id uuid, name text, contact text, role text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_role('admin') then
    raise exception 'Only an admin can see the team.' using errcode = 'insufficient_privilege';
  end if;
  return query
    select s.user_id, p.display_name, coalesce(nullif(u.email, ''), '+' || nullif(u.phone, ''))::text, s.role
    from private.staff s
    join auth.users u on u.id = s.user_id
    join public.profiles p on p.id = s.user_id
    order by s.role, p.display_name;
end $$;

-- Give someone a role by the phone number or email they sign in with. A null role removes them.
create function private.set_staff(p_contact text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  person uuid;
begin
  if not private.has_role('admin') then
    raise exception 'Only an admin can change the team.' using errcode = 'insufficient_privilege';
  end if;
  select u.id into person from auth.users u
  where case when p_contact like '%@%' then u.email = lower(btrim(p_contact))
    else u.phone = regexp_replace(p_contact, '\D', '', 'g') end;
  if person is null then
    raise exception 'Nobody has signed in with that yet. Ask them to sign in once, then add them.'
      using errcode = 'no_data_found';
  end if;
  if person = (select auth.uid()) then
    raise exception 'You cannot change your own role. Ask another admin.' using errcode = 'check_violation';
  end if;
  if p_role is null then
    delete from private.staff where user_id = person;
  else
    insert into private.staff (user_id, role) values (person, p_role)
    on conflict (user_id) do update set role = excluded.role;
  end if;
end $$;

create function private.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.has_role('reviewer') then
    raise exception 'Staff only.' using errcode = 'insufficient_privilege';
  end if;
  return jsonb_build_object(
    'people', (select count(*) from public.profiles),
    'verified', (select count(*) from public.profiles where verified_at is not null),
    'published', (select count(*) from public.candidates where is_published),
    'drafts', (select count(*) from public.candidates where not is_published),
    'open_polls', (select count(*) from public.polls where now() >= opens_at and now() < closes_at),
    'votes', (select count(*) from public.poll_votes),
    'evidence', (select count(*) from public.evidence where status = 'pending'),
    'flags', (select count(*) from public.record_flags)
  );
end $$;

create function public.my_role() returns text
language sql stable set search_path = '' as $$ select private.my_role(); $$;
create function public.staff_list() returns table (user_id uuid, name text, contact text, role text)
language sql stable set search_path = '' as $$ select * from private.staff_list(); $$;
create function public.set_staff(p_contact text, p_role text) returns void
language sql set search_path = '' as $$ select private.set_staff(p_contact, p_role); $$;
create function public.admin_overview() returns jsonb
language sql stable set search_path = '' as $$ select private.admin_overview(); $$;

revoke all on function private.my_role(), private.staff_list(), private.set_staff(text, text),
  private.admin_overview(), public.my_role(), public.staff_list(), public.set_staff(text, text),
  public.admin_overview() from public, anon;
grant execute on function private.my_role(), private.staff_list(), private.set_staff(text, text),
  private.admin_overview(), public.my_role(), public.staff_list(), public.set_staff(text, text),
  public.admin_overview() to authenticated;

-- Candidates for President reported in the press. Photos are served by the app. ------------------------

insert into public.candidates (race_id, full_name, short_name, party, photo_path, source_url, is_published)
select r.id, c.full_name, c.short_name, c.party, c.photo_path, c.source_url, true
from public.races r
cross join (values
  ('H.E William Samoei Ruto', 'Ruto', 'UDA · President of Kenya', '/candidates/ruto.jpg',
    'https://www.the-star.co.ke/news/2026-01-17-ruto-eyes-doubling-his-2022-votes-in-2027'),
  ('Hon. Edwin Sifuna', 'Sifuna', 'TEP · Senator, Nairobi', '/candidates/sifuna.jpg',
    'https://www.the-star.co.ke/news/2026-10-04-tep-it-is-sifuna-unveils-his-new-political-party')
) as c (full_name, short_name, party, photo_path, source_url)
where r.seat = 'president' and r.election_year = 2027;
