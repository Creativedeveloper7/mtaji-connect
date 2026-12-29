// Every read and write the app makes. The database decides what each person may see and do.
import { supabase } from './supabase.js';
import { shapeRace } from '../model/races.js';

const ok = ({ data, error }) => {
  if (error) throw error;
  return data;
};

const RACE = `id, seat,
  counties(name), constituencies(name, counties(name)), wards(name, constituencies(name, counties(name))),
  polls!polls_race_id_fkey(id, opens_at, closes_at, likes, poll_tallies(candidate_id, votes)),
  candidates!candidates_race_id_fkey(id, full_name, short_name, party, photo_path,
    candidate_tallies(validations, manifesto_preferences),
    candidate_milestones(position, title, reached_on),
    candidate_scores(kind, name, score),
    track_records(id, title, category, status, year, is_verified, source_url, is_published),
    pledges(id, category, body, is_published, pledge_tallies(backs, opposes)),
    candidate_updates(id, kind, title, body, happens_at, created_at, likes),
    comments(id, author_name, body, created_at, likes))`;

export function photoUrl(path) {
  if (!path || path.startsWith('/')) return path;
  return supabase.storage.from('candidate-photos').getPublicUrl(path).data.publicUrl;
}

async function placeIds({ county, cons, ward }) {
  const rows = ok(
    await supabase
      .from('wards')
      .select('id, constituencies!inner(id, name, counties!inner(id, name))')
      .eq('name', ward)
      .eq('constituencies.name', cons)
      .eq('constituencies.counties.name', county),
  );
  const w = rows[0];
  return w && { ward: w.id, cons: w.constituencies.id, county: w.constituencies.counties.id };
}

/** The races for one area, any others asked for by id, and the open polls with the most votes in Kenya. */
export async function loadRaces(loc, ids = []) {
  const now = new Date().toISOString();
  const [at, open] = await Promise.all([
    placeIds(loc),
    supabase
      .from('polls')
      .select('race_id, poll_tallies(votes)')
      .lte('opens_at', now)
      .gt('closes_at', now)
      .order('opens_at', { ascending: false })
      .limit(200)
      .then(ok),
  ]);
  const total = (p) => p.poll_tallies.reduce((t, x) => t + x.votes, 0);
  const trending = [
    ...new Set(
      open
        .slice()
        .sort((x, y) => total(y) - total(x))
        .map((p) => p.race_id),
    ),
  ].slice(0, 3);
  const want = [...new Set([...ids, ...trending])];
  const filter = ['seat.eq.president'];
  if (at) filter.push(`county_id.eq.${at.county}`, `constituency_id.eq.${at.cons}`, `ward_id.eq.${at.ward}`);
  if (want.length) filter.push(`id.in.(${want.join(',')})`);
  const rows = ok(
    await supabase
      .from('races')
      .select(RACE)
      .eq('election_year', 2027)
      .or(filter.join(','))
      .order('created_at', { referencedTable: 'candidates.comments', ascending: false })
      .limit(30, { referencedTable: 'candidates.comments' })
      .order('created_at', { referencedTable: 'candidates.candidate_updates', ascending: false })
      .limit(10, { referencedTable: 'candidates.candidate_updates' }),
  );
  return { races: rows.map((r) => shapeRace(r, photoUrl)), trending };
}

/** Candidates anywhere in Kenya whose name contains the text. */
export async function searchCandidates(text) {
  const clean = text.replace(/[%_\\]/g, '');
  if (clean.length < 2) return [];
  return ok(
    await supabase
      .from('candidates')
      .select(
        `id, full_name, race_id, races(id, seat, counties(name), constituencies(name, counties(name)),
          wards(name, constituencies(name, counties(name))))`,
      )
      .eq('is_published', true)
      .ilike('full_name', `%${clean}%`)
      .limit(5),
  ).map((c) => ({ id: c.race_id, name: c.full_name, race: shapeRace(c.races, photoUrl) }));
}

export const PAGE_OF_PROJECTS = 50;

/**
 * Published projects (track records), newest first. Every word must appear in the project's name or type, or in the
 * leader's name when searching all leaders, so "ruto roads" works.
 */
export async function searchProjects({ text = '', type = null, candidateId = null }) {
  // Letters, numbers and hyphens only: the rest has a special meaning inside a database filter.
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}-]+/gu, ' ')
    .split(' ')
    .filter(Boolean)
    .slice(0, 5);
  let leaders = [];
  if (words.length && !candidateId)
    leaders = ok(
      await supabase
        .from('candidates')
        .select('id, full_name')
        .eq('is_published', true)
        .or(words.map((w) => `full_name.ilike.%${w}%`).join(','))
        .limit(200),
    );
  let query = supabase
    .from('track_records')
    .select(
      `id, title, category, status, year, is_verified, source_url,
        candidates!inner(id, full_name, is_published, races!candidates_race_id_fkey(id, seat, counties(name),
          constituencies(name, counties(name)), wards(name, constituencies(name, counties(name)))))`,
    )
    .eq('is_published', true)
    .eq('candidates.is_published', true);
  if (candidateId) query = query.eq('candidate_id', candidateId);
  if (type) query = query.eq('category', type);
  for (const w of words) {
    const ids = leaders.filter((c) => c.full_name.toLowerCase().includes(w)).map((c) => c.id);
    const either = [`title.ilike.%${w}%`, `category.ilike.%${w}%`];
    if (ids.length) either.push(`candidate_id.in.(${ids.join(',')})`);
    query = query.or(either.join(','));
  }
  const rows = ok(
    await query
      .order('year', { ascending: false, nullsFirst: false })
      .order('id', { ascending: false })
      .limit(PAGE_OF_PROJECTS),
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    status: r.status,
    year: r.year,
    verified: r.is_verified,
    source: r.source_url,
    leader: {
      id: r.candidates.id,
      name: r.candidates.full_name,
      race: shapeRace(r.candidates.races, photoUrl),
    },
  }));
}

/** The signed-in person's profile and their own choices. Nobody else can read these. */
export async function loadMine(user) {
  const own = (table, columns) => supabase.from(table).select(columns).eq('user_id', user.id).then(ok);
  const [profile, votes, pledges, prefs, valid, likes, flags, evidence, registered] = await Promise.all([
    supabase
      .from('profiles')
      .select('display_name, verified_at, wards(name, constituencies(name, counties(name)))')
      .eq('id', user.id)
      .single()
      .then(ok),
    own('poll_votes', 'poll_id, candidate_id'),
    own('pledge_votes', 'pledge_id, backs'),
    own('manifesto_preferences', 'race_id, candidate_id'),
    own('validations', 'candidate_id'),
    own('reactions', 'poll_id, update_id, comment_id'),
    own('record_flags', 'track_record_id'),
    own('evidence', 'id, candidate_id, title, kind, file_path, link_url, note, seen_on, status, review_note'),
    own('poll_follows', 'poll_id'),
  ]);
  const map = (rows, key, value) => Object.fromEntries(rows.map((r) => [r[key], value ? r[value] : true]));
  const w = profile.wards;
  return {
    id: user.id,
    name: profile.display_name,
    verified: !!profile.verified_at,
    home: w && { county: w.constituencies.counties.name, cons: w.constituencies.name, ward: w.name },
    votes: map(votes, 'poll_id', 'candidate_id'),
    pledges: map(pledges, 'pledge_id', 'backs'),
    prefs: map(prefs, 'race_id', 'candidate_id'),
    valid: map(valid, 'candidate_id'),
    likes: Object.fromEntries(
      likes.map((r) => [
        r.poll_id ? `poll-${r.poll_id}` : r.update_id ? `u${r.update_id}` : `c${r.comment_id}`,
        true,
      ]),
    ),
    flags: map(flags, 'track_record_id'),
    evidence,
    registered: map(registered, 'poll_id'),
  };
}

// Signing in ---------------------------------------------------------------------------------------

/** Calls back with the signed-in user, or null, now and whenever it changes. Returns a stop function. */
export function onUser(callback) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    // Supabase must not be called from inside its own callback, so hand over on the next tick.
    if (event !== 'TOKEN_REFRESHED') setTimeout(() => callback(session?.user ?? null), 0);
  });
  return () => data.subscription.unsubscribe();
}

/** 0712 345 678, 712345678 and +254 712 345 678 all become +254712345678. Returns null if it is not a number. */
export function toPhone(text) {
  const t = text.replace(/[^\d+]/g, '');
  if (/^\+(?!254)\d{8,15}$/.test(t)) return t;
  const m = /^(?:\+?254|0)?([17]\d{8})$/.exec(t);
  return m ? `+254${m[1]}` : null;
}

// People choose their own PIN. Supabase keeps only a scrambled (hashed) form of it.
/** Why a new PIN is too easy to guess, or null if it is fine. */
export function weakPin(pin, phone) {
  if (!/^\d{6,12}$/.test(pin)) return 'Choose a PIN of at least 6 digits.';
  const runs = '01234567890123456789';
  const back = [...runs].reverse().join('');
  if (/^(\d{1,3})\1+$/.test(pin) || runs.includes(pin) || back.includes(pin))
    return 'That PIN is too easy to guess. Avoid repeats and runs like 123456.';
  if (phone.includes(pin)) return 'Do not use part of your phone number as your PIN.';
  return null;
}

export const signIn = async (phone, pin) =>
  ok(await supabase.auth.signInWithPassword({ phone, password: pin })).user;
export async function createAccount(phone, pin) {
  const { user, session } = ok(await supabase.auth.signUp({ phone, password: pin }));
  // No session means Supabase is waiting for a text-message code, which this app does not use.
  if (!session) throw new Error('phone provider needs confirmations off');
  return user;
}
export const signOut = async () => ok(await supabase.auth.signOut({ scope: 'local' }));

export async function saveProfile(userId, name, home) {
  const at = await placeIds(home);
  ok(await supabase.from('profiles').update({ display_name: name, ward_id: at.ward }).eq('id', userId));
}

// Taking part ----------------------------------------------------------------------------------------

const add = async (table, row) => ok(await supabase.from(table).insert(row));
const remove = async (table, userId, match) =>
  ok(
    await supabase
      .from(table)
      .delete()
      .match({ ...match, user_id: userId }),
  );
const change = async (table, userId, match, values) =>
  ok(
    await supabase
      .from(table)
      .update(values)
      .match({ ...match, user_id: userId }),
  );

export const votePoll = (pollId, raceId, candidateId) =>
  add('poll_votes', { poll_id: pollId, race_id: raceId, candidate_id: candidateId });

export function votePledge(userId, pledgeId, before, backs) {
  const match = { pledge_id: pledgeId };
  if (before === backs) return remove('pledge_votes', userId, match);
  if (before === undefined) return add('pledge_votes', { ...match, backs });
  return change('pledge_votes', userId, match, { backs });
}

export function preferManifesto(userId, raceId, before, candidateId) {
  const match = { race_id: raceId };
  if (before === candidateId) return remove('manifesto_preferences', userId, match);
  if (before === undefined) return add('manifesto_preferences', { ...match, candidate_id: candidateId });
  return change('manifesto_preferences', userId, match, { candidate_id: candidateId });
}

const toggle = (table, column) => (userId, id, on) =>
  on ? add(table, { [column]: id }) : remove(table, userId, { [column]: id });
export const validate = toggle('validations', 'candidate_id');
export const flagRecord = toggle('record_flags', 'track_record_id');
export const register = (userId, pollId, on) =>
  on
    ? add('poll_follows', { poll_id: pollId, is_registered: true })
    : remove('poll_follows', userId, { poll_id: pollId });

/** key is poll-<id>, u<id> for an update or c<id> for a comment. */
export function like(userId, key, on) {
  const id = Number(key.replace(/\D/g, ''));
  const column = key.startsWith('poll') ? 'poll_id' : key[0] === 'u' ? 'update_id' : 'comment_id';
  return on
    ? add('reactions', { kind: 'like', [column]: id })
    : remove('reactions', userId, { kind: 'like', [column]: id });
}

export const addComment = (candidateId, body) => add('comments', { candidate_id: candidateId, body });

export async function sendEvidence(userId, { file, ...row }) {
  if (file) {
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
    row.file_path = `${userId}/${crypto.randomUUID()}.${ext}`;
    ok(await supabase.storage.from('evidence').upload(row.file_path, file, { contentType: file.type }));
  }
  await add('evidence', row);
}

export async function withdrawEvidence(userId, item) {
  await remove('evidence', userId, { id: item.id });
  if (item.file_path) await supabase.storage.from('evidence').remove([item.file_path]);
}

/** Turn a database or network error into something a person can act on. */
export function explain(error) {
  const text = error?.message || '';
  if (error?.code === '42501')
    return 'That is not open to you. Votes count only in races for your own home area, while the poll is open.';
  if (error?.code === '23505') return 'You have already done that.';
  if (/90 days/.test(text)) return text;
  if (/rate limit|only request this after|too many/i.test(text))
    return 'Too many tries. Wait a minute, then try again.';
  if (error?.code === 'invalid_credentials' || /invalid login/i.test(text))
    return 'That phone number and PIN do not match an account. Check both, or create an account.';
  if (['user_already_exists', 'phone_exists'].includes(error?.code) || /already registered/i.test(text))
    return 'That phone number already has an account. Sign in instead.';
  if (/phone.*(disabled|provider|signups)|unsupported phone|sms|confirmation/i.test(text))
    return 'Accounts are not switched on yet. Please try again later.';
  if (/mime|size/i.test(text)) return 'That file cannot be used. Send a JPG, PNG, WebP or PDF up to 10 MB.';
  if (/fetch|network|load failed/i.test(text)) return 'No connection. Check your internet and try again.';
  return 'Something went wrong. Please try again.';
}
