import { useState } from 'react';
import { RACE_PLACE, findRace, must, raceName, supabase, useAction, useLoad } from './data.js';
import { FIRST_RACE, Form, Loaded, Problem, RacePicker, Sure, Tag } from './ui.jsx';

const TIMES = [
  { name: 'opens_at', label: 'Opens', type: 'datetime-local', required: true },
  { name: 'closes_at', label: 'Closes', type: 'datetime-local', required: true },
];
const inDays = (d) => new Date(Date.now() + d * 86400000).toISOString();
const show = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default function Polls({ isAdmin }) {
  const [race, setRace] = useState(FIRST_RACE);
  const [adding, setAdding] = useState(false);
  const act = useAction();
  const from = useLoad(
    () =>
      must(
        supabase
          .from('polls')
          .select(
            `id, opens_at, closes_at, races!polls_race_id_fkey(${RACE_PLACE},
              candidates!candidates_race_id_fkey(id, short_name, is_published)),
              poll_tallies(candidate_id, votes)`,
          )
          .order('closes_at', { ascending: false })
          .limit(100),
      ),
    [],
  );
  return (
    <>
      {isAdmin &&
        (adding ? (
          <section className="card">
            <h2>New Poll</h2>
            <RacePicker value={race} onChange={setRace} />
            <Form
              fields={TIMES}
              start={{ opens_at: inDays(0), closes_at: inDays(14) }}
              submit="Create Poll"
              cancel={() => setAdding(false)}
              save={async (v) => {
                const race_id = await findRace(race.seat, race);
                const running = await must(
                  supabase.from('candidates').select('id').eq('race_id', race_id).eq('is_published', true),
                );
                if (running.length < 2)
                  throw new Error('Publish at least two candidates in this race first.');
                const clash = await must(
                  supabase
                    .from('polls')
                    .select('id')
                    .eq('race_id', race_id)
                    .lt('opens_at', v.closes_at)
                    .gt('closes_at', v.opens_at),
                );
                if (clash.length) throw new Error('This race already has a poll at that time.');
                await must(supabase.from('polls').insert({ ...v, race_id }));
                setAdding(false);
                from.reload();
              }}
            />
          </section>
        ) : (
          <button className="btn go" onClick={() => setAdding(true)}>
            Add Poll
          </button>
        ))}
      <Problem>{act.error}</Problem>
      <Loaded from={from} empty="No polls yet.">
        {(rows) =>
          rows.map((p) => {
            const now = Date.now(),
              open = now >= new Date(p.opens_at) && now < new Date(p.closes_at),
              soon = now < new Date(p.opens_at),
              total = p.poll_tallies.reduce((t, x) => t + x.votes, 0),
              votes = (c) => p.poll_tallies.find((t) => t.candidate_id === c.id)?.votes ?? 0;
            return (
              <section className="card" key={p.id}>
                <div className="item">
                  <div>
                    <strong>{raceName(p.races)}</strong>
                    <p className="muted">
                      {show(p.opens_at)} to {show(p.closes_at)}
                    </p>
                  </div>
                  <Tag tone={open ? 'good' : soon ? 'warn' : 'plain'}>
                    {open ? 'Open' : soon ? 'Upcoming' : 'Closed'}
                  </Tag>
                </div>
                <p>
                  {p.races.candidates
                    .filter((c) => c.is_published || votes(c))
                    .sort((x, y) => votes(y) - votes(x))
                    .map((c) => `${c.short_name} ${votes(c)}`)
                    .join(' · ')}{' '}
                  <span className="muted">
                    ({total} {total === 1 ? 'vote' : 'votes'})
                  </span>
                </p>
                {isAdmin && open && (
                  <Sure
                    disabled={act.busy}
                    onYes={async () =>
                      (await act.run(() =>
                        must(
                          supabase
                            .from('polls')
                            .update({ closes_at: new Date().toISOString() })
                            .eq('id', p.id),
                        ),
                      )) && from.reload()
                    }
                  >
                    Close Now
                  </Sure>
                )}
                {isAdmin && soon && (
                  <Sure
                    disabled={act.busy}
                    onYes={async () =>
                      (await act.run(() => must(supabase.from('polls').delete().eq('id', p.id)))) &&
                      from.reload()
                    }
                  >
                    Delete
                  </Sure>
                )}
              </section>
            );
          })
        }
      </Loaded>
    </>
  );
}
