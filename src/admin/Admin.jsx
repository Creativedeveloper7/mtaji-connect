import { useEffect, useState } from 'react';
import { checkCode, explain as explainSignIn, onUser, sendCode, signOut, toPhone } from '../data/api.js';
import { must, supabase, useLoad } from './data.js';
import { Form, Problem } from './ui.jsx';
import Candidate from './Candidate.jsx';
import Candidates from './Candidates.jsx';
import Polls from './Polls.jsx';
import { Comments, Evidence, Flags } from './Reviews.jsx';
import { Overview, Team } from './Overview.jsx';

const PAGES = [
  { id: 'overview', label: 'Overview', page: Overview },
  { id: 'candidates', label: 'Candidates', page: Candidates },
  { id: 'polls', label: 'Polls', page: Polls },
  { id: 'evidence', label: 'Evidence', page: Evidence },
  { id: 'comments', label: 'Comments', page: Comments },
  { id: 'flags', label: 'Flags', page: Flags },
  { id: 'team', label: 'Team', page: Team, admin: true },
];

function useHash() {
  const read = () => window.location.hash.slice(1) || 'overview';
  const [hash, set] = useState(read);
  useEffect(() => {
    const on = () => {
      set(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

const Brand = () => (
  <span className="brand">
    Mtaji <small>Admin</small>
  </span>
);

function SignIn() {
  const [way, setWay] = useState('whatsapp');
  const [phone, setPhone] = useState(null);
  const friendly = async (job) => {
    try {
      await job();
    } catch (error) {
      throw new Error(explainSignIn(error));
    }
  };
  return (
    <main className="signin card">
      <Brand />
      <h1>Staff Sign In</h1>
      {way === 'email' ? (
        <Form
          key="email"
          fields={[
            { name: 'email', label: 'Email', type: 'email', autoComplete: 'username', required: true },
            {
              name: 'password',
              label: 'Password',
              type: 'password',
              autoComplete: 'current-password',
              required: true,
            },
          ]}
          submit="Sign In"
          save={(v) => must(supabase.auth.signInWithPassword(v))}
        />
      ) : phone ? (
        <Form
          key="code"
          fields={[
            {
              name: 'code',
              label: 'Code from WhatsApp',
              hint: `Sent to ${phone}`,
              inputMode: 'numeric',
              autoComplete: 'one-time-code',
              required: true,
            },
          ]}
          submit="Sign In"
          cancel={() => setPhone(null)}
          save={(v) => friendly(() => checkCode(phone, v.code))}
        />
      ) : (
        <Form
          key="phone"
          fields={[
            {
              name: 'phone',
              label: 'WhatsApp number',
              type: 'tel',
              autoComplete: 'tel',
              placeholder: '07XX XXX XXX',
              required: true,
            },
          ]}
          submit="Send Code"
          save={async (v) => {
            const to = toPhone(v.phone);
            if (!to) throw new Error('Enter a valid phone number, like 0712 345 678.');
            await friendly(() => sendCode(to));
            setPhone(to);
          }}
        />
      )}
      <button
        className="link"
        onClick={() => {
          setPhone(null);
          setWay(way === 'email' ? 'whatsapp' : 'email');
        }}
      >
        {way === 'email' ? 'Use WhatsApp instead' : 'Use email and password instead'}
      </button>
    </main>
  );
}

function Dashboard() {
  const role = useLoad(() => must(supabase.rpc('my_role')), []);
  const [name, id] = useHash().split('/');
  if (role.loading) return <p className="signin muted">Loading…</p>;
  if (!role.data)
    return (
      <main className="signin card">
        <Brand />
        <h1>{role.error ? 'Could Not Load' : 'This Account Is Not Staff'}</h1>
        <Problem>{role.error}</Problem>
        {!role.error && <p>Ask an admin to add you on the Team page, then try again.</p>}
        <div className="row">
          <button className="btn go" onClick={role.reload}>
            Try Again
          </button>
          <button className="btn" onClick={signOut}>
            Sign Out
          </button>
        </div>
      </main>
    );
  const isAdmin = role.data === 'admin';
  const pages = PAGES.filter((p) => isAdmin || !p.admin);
  const page = pages.find((p) => p.id === name) || pages[0];
  const Page = page.page;
  return (
    <div className="shell">
      <header>
        <Brand />
        <nav aria-label="Admin">
          {pages.map((p) => (
            <a key={p.id} href={`#${p.id}`} aria-current={p === page ? 'page' : undefined}>
              {p.label}
            </a>
          ))}
        </nav>
        <button className="btn" onClick={signOut}>
          Sign Out
        </button>
      </header>
      <main>
        {page.id === 'candidates' && id ? (
          <Candidate key={id} id={id} isAdmin={isAdmin} />
        ) : (
          <>
            <h1>{page.label}</h1>
            <Page isAdmin={isAdmin} />
          </>
        )}
      </main>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState();
  useEffect(() => onUser(setUser), []);
  if (user === undefined) return <p className="signin muted">Loading…</p>;
  return user ? <Dashboard key={user.id} /> : <SignIn />;
}
