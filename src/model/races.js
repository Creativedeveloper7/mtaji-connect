// Turns database rows into the race and candidate objects the screens use.

export const FIELDS = ['Roads', 'Water', 'Health', 'Schools', 'Energy'];
// How projects (track records) are sorted. The first five are also the fields leaders are scored on.
export const PROJECT_TYPES = [
  ...FIELDS,
  'Housing',
  'Agriculture',
  'Security',
  'Jobs and youth',
  'Environment',
  'Other',
];
export const INDICATORS = [
  'Development delivery',
  'Manifesto implementation',
  'Public engagement',
  'Official participation',
  'Accountability and transparency',
];
export const MILESTONES = [
  'Nomination cleared',
  'Manifesto published',
  'Ward tour',
  'Town hall series',
  'Public debate',
  'Final rally',
];
export const SEATS = [
  { id: 'pres', db: 'president', label: 'President' },
  { id: 'mp', db: 'mp', label: 'MP' },
  { id: 'mca', db: 'mca', label: 'MCA' },
  { id: 'gov', db: 'governor', label: 'Governor' },
  { id: 'sen', db: 'senator', label: 'Senator' },
  { id: 'wr', db: 'woman_rep', label: 'Woman Rep' },
];

const EMPTY = {
  empty: true,
  id: null,
  name: 'No Candidate Yet',
  short: 'TBC',
  party: 'Added once sourced',
  photo: null,
  votes: 0,
  validations: 0,
  prefs: 0,
  fields: FIELDS.map(() => null),
  indicators: INDICATORS.map(() => null),
  milestones: [],
  records: [],
  pledges: [],
  updates: [],
  comments: [],
};

/** Where a race is: Kenya, a county, a constituency or a ward. */
export function areaOf(race) {
  if (race.seat === 'pres') return 'Kenya';
  if (race.seat === 'mp') return `${race.cons} Constituency`;
  if (race.seat === 'mca') return `${race.ward} Ward`;
  return `${race.county} County`;
}

function shapePoll(p, now) {
  const votes = Object.fromEntries(p.poll_tallies.map((t) => [t.candidate_id, t.votes]));
  const opens = new Date(p.opens_at),
    closes = new Date(p.closes_at);
  return {
    id: p.id,
    opens,
    closes,
    likes: p.likes,
    votes,
    total: Object.values(votes).reduce((t, n) => t + n, 0),
    status: now < opens ? 'upcoming' : now < closes ? 'open' : 'closed',
  };
}

function shapeCandidate(c, poll, photoUrl) {
  const score = (kind, name) =>
    c.candidate_scores.find((s) => s.kind === kind && s.name === name)?.score ?? null;
  return {
    id: c.id,
    name: c.full_name,
    short: c.short_name,
    party: c.party,
    photo: photoUrl(c.photo_path),
    votes: poll?.votes[c.id] ?? 0,
    validations: c.candidate_tallies?.validations ?? 0,
    prefs: c.candidate_tallies?.manifesto_preferences ?? 0,
    fields: FIELDS.map((n) => score('field', n)),
    indicators: INDICATORS.map((n) => score('indicator', n)),
    milestones: c.candidate_milestones.slice().sort((x, y) => x.position - y.position),
    records: c.track_records
      .filter((r) => r.is_published)
      .sort((x, y) => (y.year ?? 0) - (x.year ?? 0) || y.id - x.id),
    pledges: c.pledges
      .filter((p) => p.is_published)
      .sort((x, y) => x.id - y.id)
      .map((p) => ({
        id: p.id,
        text: p.body,
        cat: p.category,
        yes: p.pledge_tallies?.backs ?? 0,
        no: p.pledge_tallies?.opposes ?? 0,
      })),
    updates: c.candidate_updates,
    comments: c.comments,
  };
}

/** Always at least two candidates, so the side-by-side layout holds; the gaps say "No Candidate Yet". */
const pad = (cands) => cands.concat(Array(Math.max(0, 2 - cands.length)).fill(EMPTY));

export function shapeRace(row, photoUrl, now = new Date()) {
  const seat = SEATS.find((s) => s.db === row.seat);
  const cons = row.constituencies ?? row.wards?.constituencies;
  const rank = { open: 0, upcoming: 1, closed: 2 };
  const polls = (row.polls ?? [])
    .map((p) => shapePoll(p, now))
    .sort((x, y) => rank[x.status] - rank[y.status] || y.opens - x.opens);
  const poll = polls[0] ?? null;
  const cands = (row.candidates ?? [])
    .map((c) => shapeCandidate(c, poll, photoUrl))
    .sort((x, y) => y.votes - x.votes || x.id - y.id);
  return {
    id: row.id,
    seat: seat.id,
    seatLabel: seat.label,
    county: (row.counties ?? cons?.counties)?.name ?? null,
    cons: cons?.name ?? null,
    ward: row.wards?.name ?? null,
    poll,
    count: cands.length,
    cands: pad(cands),
  };
}

/** The race for a seat in an area, from what has loaded, or an empty stand-in until it has. */
export function raceFor(races, seat, loc) {
  const found = races.find(
    (r) =>
      r.seat === seat &&
      (seat === 'pres' ||
        (r.county === loc.county &&
          (seat !== 'mp' || r.cons === loc.cons) &&
          (seat !== 'mca' || (r.cons === loc.cons && r.ward === loc.ward)))),
  );
  if (found) return found;
  const s = SEATS.find((x) => x.id === seat);
  return { id: null, seat, seatLabel: s.label, ...loc, poll: null, count: 0, cands: pad([]) };
}

export const share = (race, c) =>
  race.poll && race.poll.total ? Math.round((c.votes * 100) / race.poll.total) : null;

export function ago(date, now = new Date()) {
  const mins = Math.max(0, Math.round((now - new Date(date)) / 60000));
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  if (mins < 43200) return `${Math.floor(mins / 1440)}d ago`;
  return day(date);
}
export const day = (date) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
