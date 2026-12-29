import { useEffect, useState } from 'react';
import { PAGE_OF_PROJECTS, searchProjects } from '../data/api.js';
import { PROJECT_TYPES, areaOf } from '../model/races.js';
import Icon, { SEARCH_ICON } from '../components/Icon.jsx';

const pill = (on) => ({
  flex: 'none',
  height: '44px',
  padding: '0 16px',
  borderRadius: '22px',
  background: on ? 'var(--pill-bg)' : 'var(--surface)',
  color: on ? 'var(--pill-fg)' : 'var(--text)',
  boxShadow: on ? 'none' : 'var(--shadow)',
  fontSize: '13px',
  fontWeight: '600',
});

const Choices = ({ label, options, value, pick }) => (
  <div className="seats" role="group" aria-label={label} style={{ flex: 'none' }}>
    {options.map((o) => (
      <button
        key={o.id}
        className="tap"
        aria-pressed={o.id === value}
        onClick={() => pick(o.id)}
        style={pill(o.id === value)}
      >
        {o.label}
      </button>
    ))}
  </div>
);

function Project({ p, status, openLeader }) {
  const [label, bg, fg] = status[p.status];
  return (
    <li
      style={{
        padding: '14px 16px',
        borderRadius: '20px',
        background: 'var(--surface)',
        boxShadow: 'var(--shadow)',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
          {p.category}
          {p.year ? ` · ${p.year}` : ''}
        </span>
        <span
          style={{
            flex: 'none',
            padding: '4px 9px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: '600',
            background: bg,
            color: fg,
          }}
        >
          {label}
        </span>
      </div>
      <h3 style={{ fontSize: '15px', fontWeight: '600', lineHeight: '1.3', overflowWrap: 'anywhere' }}>
        {p.title}
      </h3>
      <span style={{ fontSize: '12px', color: p.verified ? 'var(--pos-text)' : 'var(--muted)' }}>
        {p.verified ? 'Verified' : 'Not independently verified'}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <button
          className="lift"
          onClick={() => openLeader(p.leader)}
          style={{
            minWidth: '0',
            minHeight: '44px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            textAlign: 'left',
            color: 'var(--text)',
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: '700' }}>{p.leader.name}</span>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
            {p.leader.race.seatLabel} · {areaOf(p.leader.race)}
          </span>
        </button>
        <a
          href={p.source}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Source for ${p.title}`}
          style={{
            flex: 'none',
            minHeight: '44px',
            display: 'flex',
            alignItems: 'center',
            fontSize: '13px',
            fontWeight: '600',
            color: 'var(--text)',
          }}
        >
          Source
        </a>
      </div>
    </li>
  );
}

const Message = ({ children }) => (
  <p style={{ padding: '24px 8px', textAlign: 'center', fontSize: '14px', color: 'var(--muted)' }}>
    {children}
  </p>
);

/** Search projects by words and type, for one leader or everyone. */
export default function ProjectsSheet({ v }) {
  const { leaders, start, status, openLeader, close } = v.projects;
  const [text, setText] = useState('');
  const [type, setType] = useState('All');
  const [who, setWho] = useState(start);
  const [turn, setTurn] = useState(0);
  const [found, setFound] = useState({ state: 'loading', rows: [] });

  // Wait for typing to pause, and ignore answers to an older search.
  useEffect(() => {
    let live = true;
    setFound((f) => ({ ...f, state: 'loading' }));
    const timer = setTimeout(() => {
      searchProjects({
        text,
        type: type === 'All' ? null : type,
        candidateId: who === 'all' ? null : who,
      }).then(
        (rows) => live && setFound({ state: 'ready', rows }),
        () => live && setFound({ state: 'failed', rows: [] }),
      );
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [text, type, who, turn]);

  const { state, rows } = found;
  const narrowed = text.trim() || type !== 'All';
  const count = rows.length === 1 ? '1 project' : `${rows.length} projects`;
  return (
    <>
      <button
        aria-label="Close project search"
        onClick={close}
        style={{
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
        }}
      />
      <div
        role="dialog"
        aria-label="Projects"
        style={{
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          height: 'calc(100% - 44px)',
          boxSizing: 'border-box',
          padding: '16px 16px 0',
          borderRadius: '30px 30px 0 0',
          background: 'var(--bg)',
          color: 'var(--text)',
          boxShadow: '0 -12px 40px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.01em' }}>Projects</h2>
          <button
            className="tap"
            aria-label="Close"
            onClick={close}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon d="M6 6l12 12M18 6L6 18" size={18} weight={2.2} join="miter" />
          </button>
        </div>
        <label
          className="search"
          style={{
            flex: 'none',
            height: '52px',
            padding: '0 16px',
            borderRadius: '26px',
            background: 'var(--surface)',
            boxShadow: 'var(--shadow)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <Icon d={SEARCH_ICON} size={18} weight={2.2} style={{ flex: 'none' }} />
          <input
            type="search"
            aria-label="Search projects"
            placeholder={who === 'all' ? 'Project or leader' : 'Project name'}
            maxLength={80}
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{ flex: '1', minWidth: '0', height: '100%', fontSize: '16px', color: 'var(--text)' }}
          />
        </label>
        {leaders.length > 0 && (
          <Choices
            label="Leader"
            value={who}
            pick={setWho}
            options={[...leaders, { id: 'all', label: 'All Leaders' }]}
          />
        )}
        <Choices
          label="Project type"
          value={type}
          pick={setType}
          options={['All', ...PROJECT_TYPES].map((t) => ({ id: t, label: t === 'All' ? 'All Types' : t }))}
        />
        <p role="status" style={{ flex: 'none', fontSize: '12px', color: 'var(--muted)' }}>
          {state === 'loading'
            ? 'Searching…'
            : state === 'failed'
              ? 'Search failed'
              : rows.length === PAGE_OF_PROJECTS
                ? `First ${PAGE_OF_PROJECTS} projects. Add a word to narrow it down.`
                : count}
        </p>
        <div
          style={{ flex: '1', minHeight: '0', overflowY: 'auto', margin: '0 -16px', padding: '0 16px 26px' }}
        >
          {state === 'failed' && (
            <>
              <Message>Could not search. Check your internet.</Message>
              <button
                className="tap"
                onClick={() => setTurn(turn + 1)}
                style={{ ...pill(true), display: 'block', margin: '0 auto' }}
              >
                Try Again
              </button>
            </>
          )}
          {state === 'ready' && !rows.length && (
            <Message>
              {narrowed
                ? `No projects match. Try fewer words${type === 'All' ? '' : ', another type'}${who === 'all' ? '' : ' or all leaders'}.`
                : 'No projects added yet. They appear here once added with a source.'}
            </Message>
          )}
          <ul
            style={{
              margin: 0,
              padding: 0,
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              opacity: state === 'loading' ? 0.5 : 1,
            }}
          >
            {rows.map((p) => (
              <Project key={p.id} p={p} status={status} openLeader={openLeader} />
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
