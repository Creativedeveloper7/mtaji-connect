import { useState } from 'react';
import { ago, day } from '../model/races.js';
import { must, supabase, useAction, useLoad } from './data.js';
import { Loaded, Problem, Tag } from './ui.jsx';

const Tabs = ({ value, onChange, options }) => (
  <div className="tabs" role="group" aria-label="Show">
    {options.map(([id, label]) => (
      <button key={id} aria-pressed={id === value} onClick={() => onChange(id)}>
        {label}
      </button>
    ))}
  </div>
);

function EvidenceItem({ e, reload }) {
  const [note, setNote] = useState(e.review_note ?? '');
  const act = useAction();
  const decide = async (status) => {
    const ok = await act.run(() =>
      must(
        supabase
          .from('evidence')
          .update({ status, review_note: note.trim() || null })
          .eq('id', e.id),
      ),
    );
    if (ok) reload();
  };
  // Open the tab first: browsers block one opened after waiting for the link.
  const view = async () => {
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    const ok = await act.run(async () => {
      const { signedUrl } = await must(supabase.storage.from('evidence').createSignedUrl(e.file_path, 300));
      if (tab) tab.location = signedUrl;
      else window.location = signedUrl;
    });
    if (!ok) tab?.close();
  };
  return (
    <section className="card">
      <div>
        <strong>{e.title}</strong>
        <p className="muted">
          About <a href={`#candidates/${e.candidate_id}`}>{e.candidates.full_name}</a> ·{' '}
          {e.track_records ? `record: ${e.track_records.title}` : 'a new record'} · sent {ago(e.created_at)}
          {e.seen_on && ` · seen ${day(e.seen_on)}`}
        </p>
      </div>
      <p>“{e.note}”</p>
      {e.link_url ? (
        <a href={e.link_url} target="_blank" rel="noopener noreferrer">
          {e.link_url}
        </a>
      ) : (
        <button className="btn" onClick={view}>
          {e.kind === 'photo' ? 'View Photo' : 'View Document'}
        </button>
      )}
      <label className="field">
        <span>Note to the sender (optional)</span>
        <input value={note} onChange={(x) => setNote(x.target.value)} maxLength={300} />
      </label>
      <Problem>{act.error}</Problem>
      <div className="row">
        {e.status !== 'accepted' && (
          <button className="btn go" disabled={act.busy} onClick={() => decide('accepted')}>
            Accept
          </button>
        )}
        {e.status !== 'rejected' && (
          <button className="btn" disabled={act.busy} onClick={() => decide('rejected')}>
            Reject
          </button>
        )}
      </div>
    </section>
  );
}

export function Evidence() {
  const [status, setStatus] = useState('pending');
  const from = useLoad(
    () =>
      must(
        supabase
          .from('evidence')
          .select(
            '*, candidates!evidence_candidate_id_fkey(full_name), track_records!evidence_track_record_id_fkey(title)',
          )
          .eq('status', status)
          .order('created_at')
          .limit(50),
      ),
    [status],
  );
  return (
    <>
      <p className="muted">
        Accepting tells the sender it checked out. To show it publicly, add or verify the track record on the
        candidate’s page.
      </p>
      <Tabs
        value={status}
        onChange={setStatus}
        options={[
          ['pending', 'To Review'],
          ['accepted', 'Accepted'],
          ['rejected', 'Rejected'],
        ]}
      />
      <Loaded from={from} empty="Nothing here.">
        {(rows) => rows.map((e) => <EvidenceItem key={e.id} e={e} reload={from.reload} />)}
      </Loaded>
    </>
  );
}

export function Comments() {
  const [hidden, setHidden] = useState('shown');
  const act = useAction();
  const from = useLoad(
    () =>
      must(
        supabase
          .from('comments')
          .select(
            'id, candidate_id, author_name, body, is_hidden, created_at, candidates!comments_candidate_id_fkey(full_name)',
          )
          .eq('is_hidden', hidden === 'hidden')
          .order('created_at', { ascending: false })
          .limit(100),
      ),
    [hidden],
  );
  return (
    <>
      <Tabs
        value={hidden}
        onChange={setHidden}
        options={[
          ['shown', 'Showing'],
          ['hidden', 'Hidden'],
        ]}
      />
      <Problem>{act.error}</Problem>
      <Loaded from={from} empty="No comments here.">
        {(rows) =>
          rows.map((c) => (
            <div className="card item" key={c.id}>
              <div>
                <p>{c.body}</p>
                <p className="muted">
                  {c.author_name} · {ago(c.created_at)} · on {c.candidates.full_name}
                </p>
              </div>
              <button
                className="btn"
                disabled={act.busy}
                onClick={async () =>
                  (await act.run(() =>
                    must(supabase.from('comments').update({ is_hidden: !c.is_hidden }).eq('id', c.id)),
                  )) && from.reload()
                }
              >
                {c.is_hidden ? 'Show Again' : 'Hide'}
              </button>
            </div>
          ))
        }
      </Loaded>
    </>
  );
}

export function Flags() {
  const from = useLoad(async () => {
    const rows = await must(
      supabase
        .from('record_flags')
        .select(
          'created_at, track_records!record_flags_track_record_id_fkey(id, title, candidate_id, candidates!track_records_candidate_id_fkey(full_name))',
        )
        .order('created_at', { ascending: false })
        .limit(1000),
    );
    const by = new Map();
    for (const { track_records: r } of rows) by.set(r.id, { ...r, n: (by.get(r.id)?.n ?? 0) + 1 });
    return [...by.values()].sort((x, y) => y.n - x.n);
  }, []);
  return (
    <>
      <p className="muted">
        Track records that citizens say look wrong. Open the candidate to correct or unpublish one.
      </p>
      <Loaded from={from} empty="No records have been flagged.">
        {(rows) =>
          rows.map((r) => (
            <a className="card item" key={r.id} href={`#candidates/${r.candidate_id}`}>
              <div>
                <strong>{r.title}</strong>
                <p className="muted">{r.candidates.full_name}</p>
              </div>
              <Tag tone="warn">
                {r.n} {r.n === 1 ? 'flag' : 'flags'}
              </Tag>
            </a>
          ))
        }
      </Loaded>
    </>
  );
}
