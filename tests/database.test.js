// @vitest-environment node
// Runs the real migrations on an in-memory Postgres, then acts as different people to check the rules hold.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';

const DIR = 'supabase/migrations/';
const ANN = '00000000-0000-0000-0000-00000000000a'; // verified, Kitisuru ward (Westlands, Nairobi)
const BEN = '00000000-0000-0000-0000-00000000000b'; // verified, Tudor ward (Mvita, Mombasa)
const CAL = '00000000-0000-0000-0000-00000000000c'; // signed up, not verified
const REV = '00000000-0000-0000-0000-00000000000d'; // reviewer
const ADM = '00000000-0000-0000-0000-00000000000e'; // admin
let db, id;

// Stand-ins for the parts Supabase provides, including its habit of granting everything by default.
const SUPABASE = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create schema storage;
  grant usage on schema auth, storage to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}', phone text, email text, email_confirmed_at timestamptz);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id serial primary key, bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant all on storage.objects, storage.objects_id_seq to authenticated;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;`;

async function as(user, sql, params) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.uid', $1, true)`, [user || '']);
    await tx.exec(`set local role ${user === 'service' ? 'service_role' : user ? 'authenticated' : 'anon'}`);
    return (await tx.query(sql, params)).rows;
  });
}
const one = async (sql, params) => Object.values((await db.query(sql, params)).rows[0])[0];
const denied = /permission denied|row-level security/;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE);
  for (const f of readdirSync(DIR).sort()) {
    await db.transaction((tx) => tx.exec(readFileSync(DIR + f, 'utf8')));
  }
  const ward = (n) => one(`select id from wards where name = $1`, [n]);
  for (const [u, n] of [
    [ANN, 'Ann Wanjiru'],
    [BEN, 'Ben Otieno'],
    [CAL, 'Cal'],
    [REV, 'Rev'],
    [ADM, 'Adm'],
  ]) {
    await db.query(`insert into auth.users values ($1, $2, $3)`, [
      u,
      { display_name: n },
      '25470000000' + u.at(-1),
    ]);
  }
  await db.query(`insert into private.staff values ($1, 'reviewer'), ($2, 'admin')`, [REV, ADM]);
  await as(ANN, `update profiles set ward_id = $1`, [await ward('Kitisuru')]);
  await as(BEN, `update profiles set ward_id = $1`, [await ward('Tudor')]);
  await as(CAL, `update profiles set ward_id = $1`, [await ward('Kitisuru')]);
  for (const u of [ANN, BEN])
    await db.query(`select record_identity_check($1, $2, 'test', null)`, [u, 'hash' + u]);

  id = {};
  id.gov = await one(
    `select r.id from races r join counties c on c.id = r.county_id where c.name = 'Nairobi' and seat = 'governor'`,
  );
  id.mca = await one(`select r.id from races r join wards w on w.id = r.ward_id where w.name = 'Tudor'`);
  const cand = async (race, n, pub) =>
    one(
      `insert into candidates (race_id, full_name, short_name, party, source_url, is_published)
         values ($1, $2, $2, 'P', 'https://x.test', $3) returning id`,
      [race, n, pub],
    );
  id.a = await cand(id.gov, 'Cand A', true);
  id.b = await cand(id.gov, 'Cand B', true);
  id.draft = await cand(id.gov, 'Draft', false);
  id.other = await cand(id.mca, 'Other', true);
  id.poll = await one(
    `insert into polls (race_id, closes_at) values ($1, now() + interval '1 day') returning id`,
    [id.gov],
  );
  id.shut = await one(
    `insert into polls (race_id, opens_at, closes_at) values ($1, now() - interval '2 day', now() - interval '1 day') returning id`,
    [id.gov],
  );
  id.pledge = await one(
    `insert into pledges (candidate_id, category, body, source_url, is_published) values ($1, 'Water', 'Pipes', 'https://x.test', true) returning id`,
    [id.a],
  );
}, 60000);

const VOTE = `insert into poll_votes (poll_id, race_id, candidate_id) values ($1, $2, $3)`;

describe('places and races', () => {
  it('seeds every place and one race per seat', async () => {
    const n = (t) => one(`select count(*)::int from ${t}`);
    expect(await Promise.all(['counties', 'constituencies', 'wards', 'races'].map(n))).toEqual([
      47, 290, 1450, 1882,
    ]);
  });
});

describe('county seats', () => {
  it('gives every county a governor, senator and woman representative race', async () => {
    const { rows } = await db.query(
      `select seat::text, count(*)::int as n from races where county_id is not null group by 1 order by 1`,
    );
    expect(rows).toEqual([
      { seat: 'governor', n: 47 },
      { seat: 'senator', n: 47 },
      { seat: 'woman_rep', n: 47 },
    ]);
  });
});

describe('poll votes', () => {
  it('counts one vote per person, and totals are public while the choice is not', async () => {
    await as(ANN, VOTE, [id.poll, id.gov, id.a]);
    await expect(as(ANN, VOTE, [id.poll, id.gov, id.b])).rejects.toThrow(/duplicate key/);
    expect(await as(null, `select candidate_id, votes from poll_tallies`)).toEqual([
      { candidate_id: id.a, votes: 1 },
    ]);
    expect(await as(BEN, `select * from poll_votes`)).toEqual([]);
    await expect(as(null, `select * from poll_votes`)).rejects.toThrow(denied);
  });
  it('refuses unverified people, other areas, closed polls and signed-out visitors', async () => {
    await expect(as(CAL, VOTE, [id.poll, id.gov, id.a])).rejects.toThrow(denied);
    await expect(as(BEN, VOTE, [id.poll, id.gov, id.a])).rejects.toThrow(denied);
    await expect(as(ANN, VOTE, [id.shut, id.gov, id.a])).rejects.toThrow(denied);
    await expect(as(null, VOTE, [id.poll, id.gov, id.a])).rejects.toThrow(denied);
  });
  it('refuses a candidate from another race, a changed vote, and voting as someone else', async () => {
    await expect(as(ANN, VOTE, [id.poll, id.gov, id.other])).rejects.toThrow();
    await expect(as(ANN, VOTE, [id.poll, id.mca, id.other])).rejects.toThrow();
    await expect(as(ANN, `update poll_votes set candidate_id = $1`, [id.b])).rejects.toThrow(denied);
    await expect(as(ANN, `delete from poll_votes`)).rejects.toThrow(denied);
    await expect(
      as(ANN, `insert into poll_votes (poll_id, race_id, candidate_id, user_id) values ($1, $2, $3, $4)`, [
        id.poll,
        id.gov,
        id.a,
        BEN,
      ]),
    ).rejects.toThrow(denied);
  });
  it('does not let anyone edit the totals', async () => {
    await expect(as(ADM, `update poll_tallies set votes = 999`)).rejects.toThrow(denied);
  });
});

describe('accounts', () => {
  it('stops people verifying themselves', async () => {
    await expect(as(CAL, `update profiles set verified_at = now()`)).rejects.toThrow(denied);
    await expect(as(CAL, `select record_identity_check($1, 'x', 'x', null)`, [CAL])).rejects.toThrow(denied);
    await expect(as(CAL, `insert into private.staff values ($1, 'admin')`, [CAL])).rejects.toThrow(denied);
  });
  it('allows one account per national ID', async () => {
    await expect(
      db.query(`select record_identity_check($1, $2, 'test', null)`, [CAL, 'hash' + ANN]),
    ).rejects.toThrow(/duplicate key/);
    expect(await one(`select verified_at from profiles where id = $1`, [CAL])).toBeNull();
  });
  it('stops a verified person hopping between wards', async () => {
    await expect(
      as(ANN, `update profiles set ward_id = (select id from wards where name = 'Tudor')`),
    ).rejects.toThrow(/90 days/);
  });
  it('shows each person only their own profile', async () => {
    expect((await as(ANN, `select id from profiles`)).map((r) => r.id)).toEqual([ANN]);
  });
});

describe('pledges, preferences and validations', () => {
  it('lets people change or withdraw, and keeps totals right', async () => {
    const tally = async () => (await as(null, `select backs, opposes from pledge_tallies`))[0];
    await as(ANN, `insert into pledge_votes (pledge_id, backs) values ($1, true)`, [id.pledge]);
    await as(ANN, `update pledge_votes set backs = false`);
    expect(await tally()).toEqual({ backs: 0, opposes: 1 });
    await as(ANN, `delete from pledge_votes`);
    expect(await tally()).toEqual({ backs: 0, opposes: 0 });

    await as(ANN, `insert into manifesto_preferences (race_id, candidate_id) values ($1, $2)`, [
      id.gov,
      id.a,
    ]);
    await as(ANN, `update manifesto_preferences set candidate_id = $1`, [id.b]);
    await as(ANN, `insert into validations (candidate_id) values ($1)`, [id.a]);
    expect(await as(null, `select * from candidate_tallies order by candidate_id`)).toEqual([
      { candidate_id: id.a, validations: 1, manifesto_preferences: 0 },
      { candidate_id: id.b, validations: 0, manifesto_preferences: 1 },
    ]);
    await expect(as(BEN, `insert into validations (candidate_id) values ($1)`, [id.a])).rejects.toThrow(
      denied,
    );
  });
});

describe('content', () => {
  it('hides drafts from the public and shows them to staff', async () => {
    const names = async (u) =>
      (await as(u, `select full_name from candidates where race_id = $1 order by 1`, [id.gov])).map(
        (r) => r.full_name,
      );
    expect(await names(null)).toEqual(['Cand A', 'Cand B']);
    expect(await names(REV)).toEqual(['Cand A', 'Cand B', 'Draft']);
  });
  it('will not publish anything without a source', async () => {
    await expect(
      as(
        ADM,
        `insert into track_records (candidate_id, title, category, status, is_published) values ($1, 'Road', 'Roads', 'completed', true)`,
        [id.a],
      ),
    ).rejects.toThrow(/need_source/);
  });
  it('lets only staff change content', async () => {
    await as(ANN, `update candidates set full_name = 'Hacked'`);
    expect(await one(`select count(*)::int from candidates where full_name = 'Hacked'`)).toBe(0);
    await expect(
      as(REV, `insert into polls (race_id, closes_at) values ($1, now() + interval '1 day')`, [id.gov]),
    ).rejects.toThrow(denied);
    await as(ADM, `insert into polls (race_id, closes_at) values ($1, now() + interval '1 day')`, [id.mca]);
  });
  it('lets a channel manager post only for their own candidate', async () => {
    await db.query(`insert into private.candidate_managers values ($1, $2)`, [BEN, id.a]);
    const post = `insert into candidate_updates (candidate_id, kind, title) values ($1, 'report', 'News')`;
    await as(BEN, post, [id.a]);
    await expect(as(BEN, post, [id.b])).rejects.toThrow(denied);
  });
});

describe('comments and evidence', () => {
  it('shows a first name, never the account, and lets reviewers hide a comment', async () => {
    const add = `insert into comments (candidate_id, body) values ($1, 'Hello')`;
    await as(ANN, add, [id.a]);
    await expect(as(CAL, add, [id.a])).rejects.toThrow(denied);
    expect(await as(null, `select author_name, body from comments`)).toEqual([
      { author_name: 'Ann', body: 'Hello' },
    ]);
    await expect(as(null, `select user_id from comments`)).rejects.toThrow(denied);
    await as(BEN, `update comments set is_hidden = true`);
    expect(await as(null, `select id from comments`)).toHaveLength(1);
    await as(REV, `update comments set is_hidden = true`);
    expect(await as(null, `select id from comments`)).toHaveLength(0);
    await as(BEN, `delete from comments where body = 'Hello'`);
    expect(await as(ANN, `select id from comments`)).toHaveLength(1);
  });
  it('keeps evidence between the sender and reviewers', async () => {
    const send = `insert into evidence (candidate_id, title, kind, file_path) values ($1, 'Bridge', 'photo', $2)`;
    await as(ANN, send, [id.a, `${ANN}/bridge.jpg`]);
    await expect(as(BEN, send, [id.a, `${ANN}/bridge.jpg`])).rejects.toThrow(denied);
    await expect(as(CAL, send, [id.a, `${CAL}/bridge.jpg`])).rejects.toThrow(denied);
    expect(await as(BEN, `select id from evidence`)).toEqual([]);
    expect(await as(REV, `select id from evidence`)).toHaveLength(1);
    await as(ANN, `update evidence set status = 'accepted'`);
    expect(await one(`select status from evidence`)).toBe('pending');

    const upload = `insert into storage.objects (bucket_id, name) values ('evidence', $1)`;
    await as(ANN, upload, [`${ANN}/bridge.jpg`]);
    await expect(as(BEN, upload, [`${ANN}/fake.jpg`])).rejects.toThrow(denied);
    expect(await as(BEN, `select * from storage.objects`)).toEqual([]);
  });
});

describe('likes', () => {
  it('counts likes publicly and never lets staff set the number', async () => {
    const id = await one(`select id from candidate_updates limit 1`);
    await as(CAL, `insert into reactions (kind, update_id) values ('like', $1)`, [id]);
    expect(await as(null, `select likes from candidate_updates where id = $1`, [id])).toEqual([{ likes: 1 }]);
    await as(CAL, `delete from reactions`);
    expect(await as(null, `select likes from candidate_updates where id = $1`, [id])).toEqual([{ likes: 0 }]);
    await expect(as(ADM, `update candidate_updates set likes = 99`)).rejects.toThrow(denied);
    await expect(as(ADM, `update polls set likes = 99`)).rejects.toThrow(denied);
  });
});

describe('withdrawing evidence', () => {
  it('works for the sender until it is reviewed', async () => {
    const left = () => one(`select count(*)::int from evidence`);
    await as(BEN, `delete from evidence`);
    expect(await left()).toBe(1);
    await as(REV, `update evidence set status = 'accepted'`);
    await as(ANN, `delete from evidence`);
    expect(await left()).toBe(1);
    await as(REV, `update evidence set status = 'pending'`);
    await as(ANN, `delete from storage.objects`);
    expect(await one(`select count(*)::int from storage.objects`)).toBe(1);
    await as(ANN, `delete from evidence`);
    await as(ANN, `delete from storage.objects`);
    expect(await one(`select count(*)::int from storage.objects`)).toBe(0);
  });
});

describe('staff tools', () => {
  const set = (u, contact, role) => as(u, `select set_staff($1, $2)`, [contact, role]);
  it('are closed to everyone else', async () => {
    expect(await as(ANN, `select my_role() as r`)).toEqual([{ r: null }]);
    for (const call of ['staff_list()', 'admin_overview()', `set_staff('254700000000c', 'admin')`]) {
      await expect(as(ANN, `select ${call}`)).rejects.toThrow(/admin|Staff/);
      await expect(as(null, `select ${call}`)).rejects.toThrow(denied);
    }
    await expect(as(REV, `select staff_list()`)).rejects.toThrow(/admin/);
    expect(Object.values((await as(REV, `select admin_overview()`))[0])[0].people).toBe(5);
  });
  it('let an admin add and remove people, but not change their own role', async () => {
    const setUser = (id, values) => db.query(`update auth.users set ${values} where id = $1`, [id]);
    await setUser(CAL, `email = 'cal@test.local', email_confirmed_at = now(), phone = null`);
    await set(ADM, ' Cal@test.local', 'reviewer');
    expect(await as(CAL, `select my_role() as r`)).toEqual([{ r: 'reviewer' }]);
    await set(ADM, 'cal@test.local', null);
    expect(await as(CAL, `select my_role() as r`)).toEqual([{ r: null }]);
    for (const nobody of ['x@test.local', '254999', ''])
      await expect(set(ADM, nobody, 'admin')).rejects.toThrow(/No account/);
    await setUser(ADM, `email = 'adm@test.local'`);
    await expect(set(ADM, 'adm@test.local', null)).rejects.toThrow(/own role/);
  });
  it('refuse phone accounts and unconfirmed emails, but can still remove them', async () => {
    const setUser = (values) => db.query(`update auth.users set ${values} where id = $1`, [CAL]);
    await setUser(`email = null, email_confirmed_at = null, phone = '254711000222'`);
    await expect(set(ADM, '+254 711 000 222', 'reviewer')).rejects.toThrow(/confirmed email/);
    await setUser(`email = 'cal@test.local', email_confirmed_at = now()`);
    await expect(set(ADM, 'cal@test.local', 'reviewer')).rejects.toThrow(/confirmed email/);
    await setUser(`email_confirmed_at = null, phone = null`);
    await expect(set(ADM, 'cal@test.local', 'reviewer')).rejects.toThrow(/confirmed email/);
    await db.query(`insert into private.staff values ($1, 'reviewer')`, [CAL]);
    await setUser(`phone = '254711000222'`);
    await set(ADM, '254711000222', null);
    expect(await as(CAL, `select my_role() as r`)).toEqual([{ r: null }]);
  });
});

describe('first candidates', () => {
  it('are published for President with a source each', async () => {
    const rows = await as(
      null,
      `select short_name, source_url from candidates c join races r on r.id = c.race_id where seat = 'president' order by 1`,
    );
    expect(rows.map((r) => r.short_name)).toEqual(['Ruto', 'Sifuna']);
    for (const r of rows) expect(r.source_url).toMatch(/^https:/);
  });
});

describe('whole database', () => {
  it('has row level security on every table', async () => {
    const open = await db.query(`select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname in ('public', 'private') and relkind = 'r' and not relrowsecurity`);
    expect(open.rows).toEqual([]);
  });
  it('removes a deleted person’s votes from the totals', async () => {
    await db.query(`delete from auth.users where id = $1`, [ANN]);
    expect(await one(`select votes from poll_tallies`)).toBe(0);
  });
});
