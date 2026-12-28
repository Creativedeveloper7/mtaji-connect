-- Mtaji Connect: who can read and write what.
-- Rules: anyone can read published content and totals. Only verified citizens can vote, comment, validate or
-- send evidence. Votes on a race count only from people whose ward is inside it. Staff manage content.

-- Helpers ------------------------------------------------------------------------------------------
-- These read private tables, so they run with the owner's rights. The private schema is not part of the API.

create function private.has_role(wanted text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.staff s
    where s.user_id = (select auth.uid()) and (s.role = wanted or s.role = 'admin')
  );
$$;

create function private.manages(candidate bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.candidate_managers m
    where m.user_id = (select auth.uid()) and m.candidate_id = candidate
  );
$$;

create function private.is_verified() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.verified_at is not null
  );
$$;

-- True when the signed-in person is verified and their ward is inside the race's area.
create function private.can_vote_in(race bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.profiles p
    join public.wards w on w.id = p.ward_id
    join public.constituencies c on c.id = w.constituency_id
    join public.races r on r.id = race
    where p.id = (select auth.uid())
      and p.verified_at is not null
      and (r.seat = 'president' or r.ward_id = w.id or r.constituency_id = c.id or r.county_id = c.county_id)
  );
$$;

create function private.race_of(candidate bigint) returns bigint
language sql stable security definer set search_path = '' as $$
  select c.race_id from public.candidates c where c.id = candidate and c.is_published;
$$;

create function private.race_of_pledge(pledge bigint) returns bigint
language sql stable security definer set search_path = '' as $$
  select private.race_of(p.candidate_id) from public.pledges p where p.id = pledge and p.is_published;
$$;

create function private.poll_is_open(poll bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.polls p where p.id = poll and now() >= p.opens_at and now() < p.closes_at);
$$;

-- Triggers -----------------------------------------------------------------------------------------

create function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 80), ''), 'Citizen'));
  return new;
end $$;
create trigger create_profile after insert on auth.users
  for each row execute function private.create_profile();

-- A verified person can move ward once every 90 days, so nobody can hop between races to vote in each.
create function private.guard_ward() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.ward_id is distinct from old.ward_id then
    if old.verified_at is not null and old.ward_id is not null
       and old.ward_set_at > now() - interval '90 days' then
      raise exception 'You can change your ward once every 90 days.' using errcode = 'check_violation';
    end if;
    new.ward_set_at := now();
  end if;
  return new;
end $$;
create trigger guard_ward before update on public.profiles
  for each row execute function private.guard_ward();

-- Comments show the first name only, copied when the comment is written.
create function private.stamp_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select split_part(p.display_name, ' ', 1) into new.author_name from public.profiles p where p.id = new.user_id;
  return new;
end $$;
create trigger stamp_comment before insert on public.comments
  for each row execute function private.stamp_comment();

create function private.tally_poll() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.poll_tallies as t (poll_id, candidate_id, votes) values (new.poll_id, new.candidate_id, 1)
    on conflict (poll_id, candidate_id) do update set votes = t.votes + 1;
  else
    update public.poll_tallies set votes = votes - 1
    where poll_id = old.poll_id and candidate_id = old.candidate_id;
  end if;
  return null;
end $$;
create trigger tally_poll after insert or delete on public.poll_votes
  for each row execute function private.tally_poll();

create function private.tally_pledge() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    update public.pledge_tallies
    set backs = backs - old.backs::int, opposes = opposes - (not old.backs)::int
    where pledge_id = old.pledge_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    insert into public.pledge_tallies as t (pledge_id, backs, opposes)
    values (new.pledge_id, new.backs::int, (not new.backs)::int)
    on conflict (pledge_id) do update set backs = t.backs + excluded.backs, opposes = t.opposes + excluded.opposes;
  end if;
  return null;
end $$;
create trigger tally_pledge after insert or update or delete on public.pledge_votes
  for each row execute function private.tally_pledge();

create function private.tally_candidate() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  is_validation int := (tg_table_name = 'validations')::int;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    update public.candidate_tallies
    set validations = validations - is_validation,
        manifesto_preferences = manifesto_preferences - (1 - is_validation)
    where candidate_id = old.candidate_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    insert into public.candidate_tallies as t (candidate_id, validations, manifesto_preferences)
    values (new.candidate_id, is_validation, 1 - is_validation)
    on conflict (candidate_id) do update
    set validations = t.validations + excluded.validations,
        manifesto_preferences = t.manifesto_preferences + excluded.manifesto_preferences;
  end if;
  return null;
end $$;
create trigger tally_validation after insert or delete on public.validations
  for each row execute function private.tally_candidate();
create trigger tally_preference after insert or update or delete on public.manifesto_preferences
  for each row execute function private.tally_candidate();

-- The ID check -------------------------------------------------------------------------------------
-- Called by our server after an identity provider confirms the person. Browsers cannot call it.

create function public.record_identity_check(p_user uuid, p_id_hash text, p_provider text, p_reference text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into private.identity_checks (user_id, id_hash, provider, provider_reference)
  values (p_user, p_id_hash, p_provider, p_reference);
  update public.profiles set verified_at = now() where id = p_user;
end $$;

-- Grants -------------------------------------------------------------------------------------------
-- Start from nothing, then open exactly what the app needs. Column lists stop people setting protected fields.

alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public;
revoke all on schema private from public;

grant execute on function public.record_identity_check(uuid, text, text, text) to service_role;
grant all on all tables in schema public to service_role;
grant usage on schema public to anon, authenticated, service_role;
grant usage on schema private to anon, authenticated;
grant execute on function private.has_role(text), private.manages(bigint), private.is_verified(),
  private.can_vote_in(bigint), private.race_of(bigint), private.race_of_pledge(bigint),
  private.poll_is_open(bigint) to anon, authenticated;

grant select on public.counties, public.constituencies, public.wards, public.races, public.candidates,
  public.candidate_milestones, public.candidate_scores, public.track_records, public.pledges,
  public.candidate_updates, public.polls, public.poll_tallies, public.pledge_tallies, public.candidate_tallies
  to anon, authenticated;
-- user_id is left out: comments must not link back to an account.
grant select (id, candidate_id, author_name, body, is_hidden, created_at) on public.comments to anon, authenticated;

grant select, update (display_name, ward_id) on public.profiles to authenticated;
grant select, insert (poll_id, race_id, candidate_id) on public.poll_votes to authenticated;
grant select, insert (poll_id, is_registered), update (is_registered), delete on public.poll_follows to authenticated;
grant select, insert (pledge_id, backs), update (backs), delete on public.pledge_votes to authenticated;
grant select, insert (race_id, candidate_id), update (candidate_id), delete
  on public.manifesto_preferences to authenticated;
grant select, insert (candidate_id), delete on public.validations to authenticated;
grant insert (candidate_id, body), update (is_hidden), delete on public.comments to authenticated;
grant select, insert (kind, poll_id, update_id, comment_id), delete on public.reactions to authenticated;
grant select, insert (candidate_id, track_record_id, title, kind, file_path, link_url, note, seen_on),
  update (status, review_note) on public.evidence to authenticated;
grant select, insert (track_record_id), delete on public.record_flags to authenticated;

-- Staff work through the same API; the policies below limit these to staff.
grant insert, update, delete on public.candidates, public.candidate_milestones, public.candidate_scores,
  public.track_records, public.pledges, public.candidate_updates, public.polls to authenticated;

-- Row level security ---------------------------------------------------------------------------------

do $$
declare t record;
begin
  for t in select schemaname, tablename from pg_tables where schemaname in ('public', 'private') loop
    execute format('alter table %I.%I enable row level security', t.schemaname, t.tablename);
  end loop;
end $$;

-- Open to everyone
create policy "read" on public.counties for select to anon, authenticated using (true);
create policy "read" on public.constituencies for select to anon, authenticated using (true);
create policy "read" on public.wards for select to anon, authenticated using (true);
create policy "read" on public.races for select to anon, authenticated using (true);
create policy "read" on public.polls for select to anon, authenticated using (true);
create policy "read" on public.poll_tallies for select to anon, authenticated using (true);
create policy "read" on public.pledge_tallies for select to anon, authenticated using (true);
create policy "read" on public.candidate_tallies for select to anon, authenticated using (true);

-- Published content. Child rows also need their candidate to be visible.
create policy "read published" on public.candidates for select to anon, authenticated
  using (is_published or (select private.has_role('reviewer')));
create policy "read published" on public.candidate_milestones for select to anon, authenticated
  using (exists (select 1 from public.candidates c where c.id = candidate_id));
create policy "read published" on public.candidate_scores for select to anon, authenticated
  using (exists (select 1 from public.candidates c where c.id = candidate_id));
create policy "read published" on public.candidate_updates for select to anon, authenticated
  using (exists (select 1 from public.candidates c where c.id = candidate_id));
create policy "read published" on public.track_records for select to anon, authenticated
  using ((is_published and exists (select 1 from public.candidates c where c.id = candidate_id))
    or (select private.has_role('reviewer')));
create policy "read published" on public.pledges for select to anon, authenticated
  using ((is_published and exists (select 1 from public.candidates c where c.id = candidate_id))
    or (select private.has_role('reviewer')));

-- Staff. Separate insert, update and delete rules, so each table has a single read rule.
do $$
declare
  t text;
  staff_check text;
begin
  foreach t in array array['candidates', 'candidate_milestones', 'candidate_scores', 'pledges', 'polls',
                           'track_records'] loop
    staff_check := format('(select private.has_role(%L))', case t when 'track_records' then 'reviewer' else 'admin' end);
    execute format('create policy "staff insert" on public.%I for insert to authenticated with check (%s)', t, staff_check);
    execute format('create policy "staff update" on public.%I for update to authenticated using (%s) with check (%s)', t, staff_check, staff_check);
    execute format('create policy "staff delete" on public.%I for delete to authenticated using (%s)', t, staff_check);
  end loop;
end $$;

create policy "channel insert" on public.candidate_updates for insert to authenticated
  with check ((select private.has_role('admin')) or private.manages(candidate_id));
create policy "channel update" on public.candidate_updates for update to authenticated
  using ((select private.has_role('admin')) or private.manages(candidate_id))
  with check ((select private.has_role('admin')) or private.manages(candidate_id));
create policy "channel delete" on public.candidate_updates for delete to authenticated
  using ((select private.has_role('admin')) or private.manages(candidate_id));

-- Your own profile
create policy "read own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "update own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Poll votes: one per person, final once cast
create policy "read own" on public.poll_votes for select to authenticated using ((select auth.uid()) = user_id);
create policy "vote" on public.poll_votes for insert to authenticated with check (
  (select auth.uid()) = user_id and private.poll_is_open(poll_id) and private.can_vote_in(race_id)
  and private.race_of(candidate_id) = race_id
);

create policy "read own" on public.poll_follows for select to authenticated using ((select auth.uid()) = user_id);
create policy "follow" on public.poll_follows for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own" on public.poll_follows for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "unfollow" on public.poll_follows for delete to authenticated using ((select auth.uid()) = user_id);

-- Pledge votes and manifesto preference: can be changed or withdrawn
create policy "read own" on public.pledge_votes for select to authenticated using ((select auth.uid()) = user_id);
create policy "vote" on public.pledge_votes for insert to authenticated
  with check ((select auth.uid()) = user_id and private.can_vote_in(private.race_of_pledge(pledge_id)));
create policy "change own" on public.pledge_votes for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and private.can_vote_in(private.race_of_pledge(pledge_id)));
create policy "withdraw" on public.pledge_votes for delete to authenticated using ((select auth.uid()) = user_id);

create policy "read own" on public.manifesto_preferences for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "choose" on public.manifesto_preferences for insert to authenticated with check (
  (select auth.uid()) = user_id and private.can_vote_in(race_id) and private.race_of(candidate_id) = race_id
);
create policy "change own" on public.manifesto_preferences for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id and private.can_vote_in(race_id) and private.race_of(candidate_id) = race_id
  );
create policy "withdraw" on public.manifesto_preferences for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "read own" on public.validations for select to authenticated using ((select auth.uid()) = user_id);
create policy "validate" on public.validations for insert to authenticated
  with check ((select auth.uid()) = user_id and private.can_vote_in(private.race_of(candidate_id)));
create policy "withdraw" on public.validations for delete to authenticated using ((select auth.uid()) = user_id);

-- Comments
create policy "read visible" on public.comments for select to anon, authenticated using (
  (not is_hidden and exists (select 1 from public.candidates c where c.id = candidate_id))
  or (select auth.uid()) = user_id or (select private.has_role('reviewer'))
);
create policy "write" on public.comments for insert to authenticated with check (
  (select auth.uid()) = user_id and (select private.is_verified()) and private.race_of(candidate_id) is not null
);
create policy "moderate" on public.comments for update to authenticated
  using ((select private.has_role('reviewer'))) with check ((select private.has_role('reviewer')));
create policy "delete own" on public.comments for delete to authenticated using ((select auth.uid()) = user_id);

create policy "read own" on public.reactions for select to authenticated using ((select auth.uid()) = user_id);
create policy "react" on public.reactions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "undo" on public.reactions for delete to authenticated using ((select auth.uid()) = user_id);

-- Evidence: seen only by its sender and reviewers
create policy "read own or review" on public.evidence for select to authenticated
  using ((select auth.uid()) = user_id or (select private.has_role('reviewer')));
create policy "send" on public.evidence for insert to authenticated with check (
  (select auth.uid()) = user_id and (select private.is_verified())
  and (file_path is null or starts_with(file_path, (select auth.uid())::text || '/'))
);
create policy "review" on public.evidence for update to authenticated
  using ((select private.has_role('reviewer'))) with check ((select private.has_role('reviewer')));

create policy "read own or review" on public.record_flags for select to authenticated
  using ((select auth.uid()) = user_id or (select private.has_role('reviewer')));
create policy "flag" on public.record_flags for insert to authenticated
  with check ((select auth.uid()) = user_id and (select private.is_verified()));
create policy "unflag" on public.record_flags for delete to authenticated using ((select auth.uid()) = user_id);
