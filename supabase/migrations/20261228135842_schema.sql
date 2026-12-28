-- Mtaji Connect: tables.
-- Access rules are in the security migration. Nothing here is reachable through the API until that runs.

create schema if not exists private;

-- Places ---------------------------------------------------------------------------------------

create table public.counties (
  id smallint generated always as identity primary key,
  name text not null unique
);

create table public.constituencies (
  id smallint generated always as identity primary key,
  county_id smallint not null references public.counties (id),
  name text not null,
  unique (county_id, name)
);

create table public.wards (
  id integer generated always as identity primary key,
  constituency_id smallint not null references public.constituencies (id),
  name text not null,
  unique (constituency_id, name)
);

-- Races and candidates ---------------------------------------------------------------------------

create type public.seat as enum ('president', 'governor', 'senator', 'woman_rep', 'mp', 'mca');

create table public.races (
  id bigint generated always as identity primary key,
  election_year smallint not null,
  seat public.seat not null,
  county_id smallint references public.counties (id),
  constituency_id smallint references public.constituencies (id),
  ward_id integer references public.wards (id),
  unique nulls not distinct (election_year, seat, county_id, constituency_id, ward_id),
  -- Each race points only at the most specific place it covers.
  constraint races_place_matches_seat check (
    case seat
      when 'president' then num_nonnulls(county_id, constituency_id, ward_id) = 0
      when 'mp' then constituency_id is not null and num_nonnulls(county_id, ward_id) = 0
      when 'mca' then ward_id is not null and num_nonnulls(county_id, constituency_id) = 0
      else county_id is not null and num_nonnulls(constituency_id, ward_id) = 0
    end
  )
);
create index on public.races (county_id);
create index on public.races (constituency_id);
create index on public.races (ward_id);

create table public.candidates (
  id bigint generated always as identity primary key,
  race_id bigint not null references public.races (id),
  full_name text not null check (length(full_name) between 2 and 120),
  short_name text not null check (length(short_name) between 1 and 40),
  party text not null,
  photo_path text,
  source_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, race_id),
  unique (race_id, full_name),
  constraint candidates_need_source check (not is_published or source_url is not null)
);

create table public.candidate_milestones (
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  position smallint not null check (position between 1 and 6),
  title text not null,
  reached_on date,
  source_url text,
  primary key (candidate_id, position),
  constraint milestones_need_source check (reached_on is null or source_url is not null)
);

-- Ratings by field (roads, water...) and by scorecard indicator. Every score needs a source.
create table public.candidate_scores (
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  kind text not null check (kind in ('field', 'indicator')),
  name text not null,
  score smallint not null check (score between 0 and 100),
  source_url text not null,
  scored_at timestamptz not null default now(),
  primary key (candidate_id, kind, name)
);

create table public.track_records (
  id bigint generated always as identity primary key,
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  title text not null,
  category text not null,
  status text not null check (status in ('completed', 'ongoing', 'stalled', 'promised')),
  year smallint,
  is_verified boolean not null default false,
  source_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint track_records_need_source check (not is_published or source_url is not null)
);
create index on public.track_records (candidate_id);

create table public.pledges (
  id bigint generated always as identity primary key,
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  category text not null,
  body text not null,
  source_url text,
  is_published boolean not null default false,
  constraint pledges_need_source check (not is_published or source_url is not null)
);
create index on public.pledges (candidate_id);

create table public.candidate_updates (
  id bigint generated always as identity primary key,
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  kind text not null check (kind in ('report', 'announcement', 'upcoming')),
  title text not null check (length(title) <= 200),
  body text not null default '' check (length(body) <= 4000),
  source_url text,
  happens_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.candidate_updates (candidate_id, created_at desc);

-- People -----------------------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Citizen' check (length(display_name) between 1 and 80),
  ward_id integer references public.wards (id),
  ward_set_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.profiles (ward_id);

-- One row per verified citizen. Holds a keyed hash, never the ID number itself.
create table private.identity_checks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  id_hash text not null unique,
  provider text not null,
  provider_reference text,
  checked_at timestamptz not null default now()
);

create table private.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'reviewer'))
);

-- Who may post to a candidate's authorised channel.
create table private.candidate_managers (
  user_id uuid not null references auth.users (id) on delete cascade,
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  primary key (user_id, candidate_id)
);
create index on private.candidate_managers (candidate_id);

-- Polls ------------------------------------------------------------------------------------------

create table public.polls (
  id bigint generated always as identity primary key,
  race_id bigint not null references public.races (id),
  opens_at timestamptz not null default now(),
  closes_at timestamptz not null,
  unique (id, race_id),
  check (closes_at > opens_at)
);
create index on public.polls (race_id);

create table public.poll_votes (
  poll_id bigint not null,
  race_id bigint not null,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  candidate_id bigint not null,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id),
  -- Together these guarantee the candidate is standing in the race the poll is about.
  foreign key (poll_id, race_id) references public.polls (id, race_id) on delete cascade,
  foreign key (candidate_id, race_id) references public.candidates (id, race_id)
);
create index on public.poll_votes (user_id);
create index on public.poll_votes (candidate_id, race_id);

create table public.poll_follows (
  poll_id bigint not null references public.polls (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  is_registered boolean not null default false,
  primary key (user_id, poll_id)
);
create index on public.poll_follows (poll_id);

-- Citizen input ----------------------------------------------------------------------------------

create table public.pledge_votes (
  pledge_id bigint not null references public.pledges (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  backs boolean not null,
  primary key (pledge_id, user_id)
);
create index on public.pledge_votes (user_id);

create table public.manifesto_preferences (
  race_id bigint not null references public.races (id),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  candidate_id bigint not null,
  primary key (race_id, user_id),
  foreign key (candidate_id, race_id) references public.candidates (id, race_id) on delete cascade
);
create index on public.manifesto_preferences (user_id);
create index on public.manifesto_preferences (candidate_id, race_id);

create table public.validations (
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  primary key (candidate_id, user_id)
);
create index on public.validations (user_id);

create table public.comments (
  id bigint generated always as identity primary key,
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  author_name text not null default '',
  body text not null check (length(btrim(body)) between 1 and 1000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.comments (candidate_id, created_at desc);
create index on public.comments (user_id);

create table public.reactions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('like', 'save')),
  poll_id bigint references public.polls (id) on delete cascade,
  update_id bigint references public.candidate_updates (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  check (num_nonnulls(poll_id, update_id, comment_id) = 1),
  unique nulls not distinct (user_id, kind, poll_id, update_id, comment_id)
);
create index on public.reactions (poll_id);
create index on public.reactions (update_id);
create index on public.reactions (comment_id);

create table public.evidence (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  track_record_id bigint references public.track_records (id) on delete set null,
  title text not null check (length(title) between 3 and 200),
  kind text not null check (kind in ('photo', 'doc', 'link')),
  file_path text,
  link_url text check (link_url ~ '^https?://'),
  note text not null default '' check (length(note) <= 1000),
  seen_on date,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  review_note text,
  created_at timestamptz not null default now(),
  check (case when kind = 'link' then link_url is not null else file_path is not null end)
);
create index on public.evidence (user_id);
create index on public.evidence (candidate_id);
create index on public.evidence (track_record_id);
create index on public.evidence (created_at) where status = 'pending';

create table public.record_flags (
  track_record_id bigint not null references public.track_records (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (track_record_id, user_id)
);
create index on public.record_flags (user_id);

-- Public totals ----------------------------------------------------------------------------------
-- Kept by triggers, so totals can be public while each person's choice stays private.

create table public.poll_tallies (
  poll_id bigint not null references public.polls (id) on delete cascade,
  candidate_id bigint not null references public.candidates (id) on delete cascade,
  votes integer not null default 0,
  primary key (poll_id, candidate_id)
);
create index on public.poll_tallies (candidate_id);

create table public.pledge_tallies (
  pledge_id bigint primary key references public.pledges (id) on delete cascade,
  backs integer not null default 0,
  opposes integer not null default 0
);

create table public.candidate_tallies (
  candidate_id bigint primary key references public.candidates (id) on delete cascade,
  validations integer not null default 0,
  manifesto_preferences integer not null default 0
);
