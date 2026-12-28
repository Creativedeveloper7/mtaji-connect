import { useState } from 'react';
import { photoUrl } from '../data/api.js';
import { RACE_PLACE, findRace, must, raceName, supabase, useLoad } from './data.js';
import { FIRST_RACE, Form, Loaded, RacePicker, Tag } from './ui.jsx';

export default function Candidates({ isAdmin }) {
  const [text, setText] = useState('');
  const [show, setShow] = useState('all');
  const [adding, setAdding] = useState(false);
  const [race, setRace] = useState(FIRST_RACE);
  const from = useLoad(() => {
    let q = supabase
      .from('candidates')
      .select(`id, full_name, party, photo_path, is_published, races!candidates_race_id_fkey(${RACE_PLACE})`)
      .order('created_at', { ascending: false })
      .limit(100);
    const t = text.replace(/[%_\\]/g, '').trim();
    if (t) q = q.ilike('full_name', `%${t}%`);
    if (show !== 'all') q = q.eq('is_published', show === 'published');
    return must(q);
  }, [text, show]);
  return (
    <>
      {isAdmin &&
        (adding ? (
          <section className="card">
            <h2>New Candidate</h2>
            <RacePicker value={race} onChange={setRace} />
            <Form
              fields={[
                { name: 'full_name', label: 'Full name', required: true, minLength: 2, maxLength: 120 },
                {
                  name: 'short_name',
                  label: 'Short name',
                  required: true,
                  maxLength: 40,
                  hint: 'Shown on buttons and small cards, like Ruto.',
                },
                { name: 'party', label: 'Party', required: true },
                {
                  name: 'source_url',
                  label: 'Source link',
                  type: 'url',
                  placeholder: 'https://',
                  hint: 'A news report or IEBC page showing this person is running. Needed before you can publish.',
                },
              ]}
              submit="Save As Draft"
              cancel={() => setAdding(false)}
              save={async (v) => {
                const race_id = await findRace(race.seat, race);
                const row = await must(
                  supabase
                    .from('candidates')
                    .insert({ ...v, race_id })
                    .select('id')
                    .single(),
                );
                window.location.hash = `candidates/${row.id}`;
              }}
            />
          </section>
        ) : (
          <button className="btn go" onClick={() => setAdding(true)}>
            Add Candidate
          </button>
        ))}
      <div className="grid">
        <label className="field">
          <span>Find by name</span>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label className="field">
          <span>Show</span>
          <select value={show} onChange={(e) => setShow(e.target.value)}>
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </label>
      </div>
      <Loaded from={from} empty="No candidates match.">
        {(rows) =>
          rows.map((c) => (
            <a className="card item" key={c.id} href={`#candidates/${c.id}`}>
              {c.photo_path ? <img src={photoUrl(c.photo_path)} alt="" /> : <span className="nophoto" />}
              <div>
                <strong>{c.full_name}</strong>
                <p className="muted">
                  {raceName(c.races)} · {c.party}
                </p>
              </div>
              <Tag tone={c.is_published ? 'good' : 'warn'}>{c.is_published ? 'Published' : 'Draft'}</Tag>
            </a>
          ))
        }
      </Loaded>
    </>
  );
}
