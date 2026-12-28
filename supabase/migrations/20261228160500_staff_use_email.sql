-- People sign in with a phone number and their ID number as the PIN. Phone numbers are not confirmed and ID numbers
-- can be known to others, so that is not enough for staff: only accounts with a confirmed email and no phone
-- sign-in can be given a role. Roles can still be removed from any account.

create or replace function private.set_staff(p_contact text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  person auth.users;
begin
  if not private.has_role('admin') then
    raise exception 'Only an admin can change the team.' using errcode = 'insufficient_privilege';
  end if;
  select u.* into person from auth.users u
  where case when p_contact like '%@%' then u.email = lower(btrim(p_contact))
    else u.phone = regexp_replace(p_contact, '\D', '', 'g') end;
  if person.id is null then
    raise exception 'No account uses that email. Create it in Supabase first, then add them here.'
      using errcode = 'no_data_found';
  end if;
  if person.id = (select auth.uid()) then
    raise exception 'You cannot change your own role. Ask another admin.' using errcode = 'check_violation';
  end if;
  if p_role is null then
    delete from private.staff where user_id = person.id;
    return;
  end if;
  if person.email_confirmed_at is null or coalesce(person.phone, '') <> '' then
    raise exception 'Staff must sign in with a confirmed email and a password, not a phone number.'
      using errcode = 'check_violation';
  end if;
  insert into private.staff (user_id, role) values (person.id, p_role)
  on conflict (user_id) do update set role = excluded.role;
end $$;
