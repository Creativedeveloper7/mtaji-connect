import { useState } from 'react';
import { photoUrl } from '../data/api.js';
import { FIELDS, INDICATORS, MILESTONES, PROJECT_TYPES } from '../model/races.js';
import { RACE_PLACE, must, raceName, supabase, useAction, useLoad } from './data.js';
import { Form, Loaded, Problem, Sure, Tag } from './ui.jsx';

const SOURCE = { name: 'source_url', label: 'Source link', type: 'url', placeholder: 'https://' };
const SHOW = { name: 'is_published', label: 'Show in the app', type: 'check', hint: 'Needs a source link.' };
const live = (r) => [r.is_published ? 'good' : 'warn', r.is_published ? 'Published' : 'Draft'];

const LISTS = [
  {
    table: 'track_records',
    title: 'Projects And Track Record',
    note: 'Citizens can search these by name, type and leader.',
    add: 'Add Project',
    staff: 'reviewer',
    fields: [
      { name: 'title', label: 'What was promised or done', required: true },
      { name: 'category', label: 'Type of project', options: PROJECT_TYPES },
      {
        name: 'status',
        label: 'Status',
        options: [
          ['completed', 'Completed'],
          ['ongoing', 'Ongoing'],
          ['stalled', 'Stalled'],
          ['promised', 'Promised'],
        ],
      },
      { name: 'year', label: 'Year', type: 'number', min: 1963, max: 2100 },
      SOURCE,
      {
        name: 'is_verified',
        label: 'Independently verified',
        type: 'check',
        hint: 'Tick only if someone checked it against evidence.',
      },
      SHOW,
    ],
    line: (r) => [
      r.title,
      [r.category, r.year, r.status, r.is_verified && 'verified'].filter(Boolean).join(' · '),
      ...live(r),
    ],
  },
  {
    table: 'pledges',
    title: 'Manifesto Pledges',
    add: 'Add Pledge',
    staff: 'admin',
    fields: [
      {
        name: 'body',
        label: 'Pledge',
        type: 'long',
        required: true,
        hint: 'Use the candidate’s own words where you can.',
      },
      { name: 'category', label: 'Topic', required: true, placeholder: 'Water' },
      SOURCE,
      SHOW,
    ],
    line: (r) => [r.body, r.category, ...live(r)],
  },
  {
    table: 'candidate_updates',
    title: 'Official Updates',
    add: 'Post Update',
    staff: 'admin',
    note: 'Shown as coming from the candidate’s official channel, so post only what they have published.',
    fields: [
      { name: 'title', label: 'Headline', required: true, maxLength: 200 },
      {
        name: 'kind',
        label: 'Type',
        options: [
          ['report', 'Report'],
          ['announcement', 'Announcement'],
          ['upcoming', 'Upcoming event'],
        ],
      },
      { name: 'body', label: 'Details', type: 'long', maxLength: 4000, blank: '' },
      { name: 'happens_at', label: 'Event time', type: 'datetime-local', hint: 'Only for upcoming events.' },
      SOURCE,
    ],
    line: (r) => [r.title, r.kind, 'good', 'Live'],
  },
];

function List({ config, candidateId, isAdmin }) {
  const { table, title, add, fields, line, note, staff } = config;
  const from = useLoad(
    () =>
      must(
        supabase.from(table).select('*').eq('candidate_id', candidateId).order('id', { ascending: false }),
      ),
    [table, candidateId],
  );
  const [editing, edit] = useState(null); // null, 'new' or a row id
  const act = useAction();
  const canEdit = isAdmin || staff === 'reviewer';
  const done = () => {
    edit(null);
    from.reload();
  };
  const save = (id) => async (v) => {
    await must(
      id
        ? supabase.from(table).update(v).eq('id', id)
        : supabase.from(table).insert({ ...v, candidate_id: candidateId }),
    );
    done();
  };
  return (
    <section className="card">
      <h2>{title}</h2>
      {note && <p className="muted">{note}</p>}
      <Problem>{act.error}</Problem>
      <Loaded from={from}>
        {(rows) => (
          <>
            {rows.length === 0 && editing !== 'new' && <p className="muted">None yet.</p>}
            {rows.map((r) => {
              const [head, sub, tone, tag] = line(r);
              return editing === r.id ? (
                <Form
                  key={r.id}
                  fields={fields}
                  start={r}
                  save={save(r.id)}
                  cancel={() => edit(null)}
                  extra={
                    <Sure
                      onYes={async () =>
                        (await act.run(() => must(supabase.from(table).delete().eq('id', r.id)))) && done()
                      }
                    >
                      Delete
                    </Sure>
                  }
                />
              ) : (
                <div className="item line" key={r.id}>
                  <div>
                    <strong>{head}</strong>
                    <p className="muted">{sub}</p>
                  </div>
                  <Tag tone={tone}>{tag}</Tag>
                  {canEdit && (
                    <button className="btn" aria-label={`Edit ${head}`} onClick={() => edit(r.id)}>
                      Edit
                    </button>
                  )}
                </div>
              );
            })}
          </>
        )}
      </Loaded>
      {editing === 'new' ? (
        <Form fields={fields} save={save(null)} submit={add} cancel={() => edit(null)} />
      ) : (
        canEdit && (
          <button className="btn" onClick={() => edit('new')}>
            {add}
          </button>
        )
      )}
    </section>
  );
}

function Scores({ candidateId, isAdmin }) {
  const from = useLoad(
    () => must(supabase.from('candidate_scores').select('*').eq('candidate_id', candidateId)),
    [candidateId],
  );
  const [open, setOpen] = useState(null);
  const act = useAction();
  const rows = [...FIELDS.map((name) => ['field', name]), ...INDICATORS.map((name) => ['indicator', name])];
  return (
    <section className="card">
      <h2>Scores</h2>
      <p className="muted">
        0 to 100, each with a source. The overall index shows once all five fields (Roads to Energy) have a
        score.
      </p>
      <Problem>{act.error}</Problem>
      <Loaded from={from}>
        {(scores) =>
          rows.map(([kind, name]) => {
            const has = scores.find((s) => s.kind === kind && s.name === name);
            const key = { candidate_id: candidateId, kind, name };
            const done = () => {
              setOpen(null);
              from.reload();
            };
            return open === kind + name ? (
              <Form
                key={kind + name}
                fields={[
                  {
                    name: 'score',
                    label: `${name} score`,
                    type: 'number',
                    min: 0,
                    max: 100,
                    step: 1,
                    required: true,
                  },
                  { ...SOURCE, required: true },
                ]}
                start={has}
                cancel={() => setOpen(null)}
                save={async (v) => {
                  await must(supabase.from('candidate_scores').upsert({ ...key, ...v }));
                  done();
                }}
                extra={
                  has && (
                    <Sure
                      onYes={async () =>
                        (await act.run(() => must(supabase.from('candidate_scores').delete().match(key)))) &&
                        done()
                      }
                    >
                      Remove Score
                    </Sure>
                  )
                }
              />
            ) : (
              <div className="item line" key={kind + name}>
                <div>
                  <strong>{name}</strong>
                </div>
                <span>{has ? has.score : '—'}</span>
                {isAdmin && (
                  <button
                    className="btn"
                    aria-label={`Edit ${name} score`}
                    onClick={() => setOpen(kind + name)}
                  >
                    Edit
                  </button>
                )}
              </div>
            );
          })
        }
      </Loaded>
    </section>
  );
}

function Milestones({ candidateId, isAdmin }) {
  const from = useLoad(
    () => must(supabase.from('candidate_milestones').select('*').eq('candidate_id', candidateId)),
    [candidateId],
  );
  const [open, setOpen] = useState(null);
  return (
    <section className="card">
      <h2>Campaign Milestones</h2>
      <Loaded from={from}>
        {(rows) =>
          MILESTONES.map((title, i) => {
            const has = rows.find((r) => r.position === i + 1);
            return open === i ? (
              <Form
                key={title}
                fields={[
                  {
                    name: 'reached_on',
                    label: `${title}: date reached`,
                    type: 'date',
                    hint: 'Clear the date to mark it not reached.',
                  },
                  SOURCE,
                ]}
                start={has}
                cancel={() => setOpen(null)}
                save={async (v) => {
                  // Save all six, so the app knows what comes next.
                  const all = MILESTONES.map((t, j) => ({
                    candidate_id: candidateId,
                    position: j + 1,
                    title: t,
                    reached_on: null,
                    source_url: null,
                    ...rows.find((r) => r.position === j + 1),
                    ...(j === i && v),
                  }));
                  await must(supabase.from('candidate_milestones').upsert(all));
                  setOpen(null);
                  from.reload();
                }}
              />
            ) : (
              <div className="item line" key={title}>
                <div>
                  <strong>{title}</strong>
                </div>
                <Tag tone={has?.reached_on ? 'good' : 'plain'}>{has?.reached_on ?? 'Not reached'}</Tag>
                {isAdmin && (
                  <button className="btn" aria-label={`Edit ${title}`} onClick={() => setOpen(i)}>
                    Edit
                  </button>
                )}
              </div>
            );
          })
        }
      </Loaded>
    </section>
  );
}

function Photo({ c, reload }) {
  const act = useAction();
  const upload = async (file) => {
    if (!file) return;
    const ok = await act.run(async () => {
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type];
      if (!ext) throw new Error('Use a JPG, PNG or WebP photo.');
      if (file.size > 5 * 1024 * 1024) throw new Error('Use a photo under 5 MB.');
      const path = `${c.id}-${Date.now()}.${ext}`;
      const store = supabase.storage.from('candidate-photos');
      await must(store.upload(path, file, { contentType: file.type }));
      await must(supabase.from('candidates').update({ photo_path: path }).eq('id', c.id));
      if (c.photo_path && !c.photo_path.startsWith('/')) await store.remove([c.photo_path]);
    });
    if (ok) reload();
  };
  return (
    <div className="photo">
      {c.photo_path ? <img src={photoUrl(c.photo_path)} alt={c.full_name} /> : <span className="nophoto" />}
      <label className="btn">
        {act.busy ? 'Uploading…' : c.photo_path ? 'Change Photo' : 'Add Photo'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={act.busy}
          onChange={(e) => upload(e.target.files[0])}
        />
      </label>
      <Problem>{act.error}</Problem>
    </div>
  );
}

export default function Candidate({ id, isAdmin }) {
  const from = useLoad(
    () =>
      must(
        supabase
          .from('candidates')
          .select(`*, races!candidates_race_id_fkey(${RACE_PLACE})`)
          .eq('id', Number(id))
          .single(),
      ),
    [id],
  );
  const act = useAction();
  return (
    <Loaded from={from}>
      {(c) => (
        <>
          <a className="link" href="#candidates">
            ← All candidates
          </a>
          <h1>{c.full_name}</h1>
          <p className="muted">{raceName(c.races)}</p>
          {isAdmin ? (
            <section className="card">
              <h2>Details</h2>
              <Photo c={c} reload={from.reload} />
              <Form
                fields={[
                  { name: 'full_name', label: 'Full name', required: true, minLength: 2, maxLength: 120 },
                  { name: 'short_name', label: 'Short name', required: true, maxLength: 40 },
                  { name: 'party', label: 'Party', required: true },
                  SOURCE,
                  { ...SHOW, label: 'Published' },
                ]}
                start={c}
                save={async (v) => {
                  await must(supabase.from('candidates').update(v).eq('id', c.id));
                  from.reload();
                }}
                extra={
                  <Sure
                    disabled={act.busy}
                    onYes={async () => {
                      if (await act.run(() => must(supabase.from('candidates').delete().eq('id', c.id))))
                        window.location.hash = 'candidates';
                    }}
                  >
                    Delete
                  </Sure>
                }
              />
              <Problem>{act.error}</Problem>
            </section>
          ) : (
            <p className="muted">Only admins can edit the profile. You can edit track records.</p>
          )}
          {LISTS.map((l) => (
            <List key={l.table} config={l} candidateId={c.id} isAdmin={isAdmin} />
          ))}
          <Scores candidateId={c.id} isAdmin={isAdmin} />
          <Milestones candidateId={c.id} isAdmin={isAdmin} />
        </>
      )}
    </Loaded>
  );
}
