import { must, supabase, useAction, useLoad } from './data.js';
import { Form, Loaded, Problem, Sure, Tag } from './ui.jsx';

const n = (x) => x.toLocaleString('en');

export function Overview() {
  const from = useLoad(() => must(supabase.rpc('admin_overview')), []);
  return (
    <Loaded from={from}>
      {(d) => (
        <>
          <h2>Needs You</h2>
          <div className="stats">
            <a className="card" href="#evidence">
              <strong>{n(d.evidence)}</strong> evidence to review
            </a>
            <a className="card" href="#flags">
              <strong>{n(d.flags)}</strong> flagged records
            </a>
            <a className="card" href="#candidates">
              <strong>{n(d.drafts)}</strong> draft candidates
            </a>
          </div>
          <h2>So Far</h2>
          <div className="stats">
            <div className="card">
              <strong>{n(d.people)}</strong> people signed up
            </div>
            <div className="card">
              <strong>{n(d.verified)}</strong> with ID checked
            </div>
            <div className="card">
              <strong>{n(d.published)}</strong> candidates published
            </div>
            <div className="card">
              <strong>{n(d.open_polls)}</strong> polls open
            </div>
            <div className="card">
              <strong>{n(d.votes)}</strong> poll votes
            </div>
          </div>
        </>
      )}
    </Loaded>
  );
}

const ROLES = [
  ['reviewer', 'Reviewer: checks evidence, comments and track records'],
  ['admin', 'Admin: can do everything'],
];

export function Team() {
  const from = useLoad(() => must(supabase.rpc('staff_list')), []);
  const act = useAction();
  const set = (contact, role) => must(supabase.rpc('set_staff', { p_contact: contact, p_role: role }));
  return (
    <>
      <section className="card">
        <h2>Add Someone</h2>
        <p className="muted">They must have signed in once, here or in the app.</p>
        <Form
          key={from.data?.length}
          fields={[
            {
              name: 'contact',
              label: 'Phone or email they sign in with',
              placeholder: '+254712345678',
              hint: 'Write phone numbers with the country code.',
              required: true,
            },
            { name: 'role', label: 'Role', options: ROLES },
          ]}
          submit="Add To Team"
          save={async (v) => {
            await set(v.contact, v.role);
            from.reload();
          }}
        />
      </section>
      <Problem>{act.error}</Problem>
      <Loaded from={from}>
        {(rows) =>
          rows.map((r) => (
            <div className="card item" key={r.user_id}>
              <div>
                <strong>{r.name}</strong>
                <p className="muted">{r.contact}</p>
              </div>
              <Tag tone={r.role === 'admin' ? 'good' : 'plain'}>{r.role}</Tag>
              <Sure
                disabled={act.busy}
                onYes={async () => (await act.run(() => set(r.contact, null))) && from.reload()}
              >
                Remove
              </Sure>
            </div>
          ))
        }
      </Loaded>
    </>
  );
}
