import { useState } from 'react';
import PLACES from '../data/places.json';
import { SEATS } from '../model/races.js';
import { fromLocal, toLocal, useAction } from './data.js';

export const Problem = ({ children }) =>
  children ? (
    <p className="problem" role="alert">
      {children}
    </p>
  ) : null;

export const Tag = ({ tone = 'plain', children }) => <span className={`tag ${tone}`}>{children}</span>;

export function Loaded({ from, empty, children }) {
  if (from.error)
    return (
      <div className="card">
        <Problem>{from.error}</Problem>
        <button className="btn" onClick={from.reload}>
          Try Again
        </button>
      </div>
    );
  if (from.loading) return <p className="muted">Loading…</p>;
  if (empty && from.data.length === 0) return <p className="card muted">{empty}</p>;
  return children(from.data);
}

/** A button that asks for a second click before doing something that cannot be undone. */
export function Sure({ children, ask = 'Tap Again To Confirm', onYes, disabled }) {
  const [asked, setAsked] = useState(false);
  return (
    <button
      type="button"
      className={asked ? 'btn danger' : 'btn'}
      disabled={disabled}
      onBlur={() => setAsked(false)}
      onClick={() => {
        if (asked) onYes();
        setAsked(!asked);
      }}
    >
      {asked ? ask : children}
    </button>
  );
}

export function Field({ field, value, onChange }) {
  const { name, label, type = 'text', options, hint, required, ...rest } = field;
  const props = {
    ...rest,
    name,
    required,
    value: value ?? '',
    onChange: (e) => onChange(e.target.value),
  };
  if (type === 'check')
    return (
      <label className="check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        <span>
          {label}
          {hint && <small>{hint}</small>}
        </span>
      </label>
    );
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <select {...props}>
          {options.map((o) => {
            const [id, text] = Array.isArray(o) ? o : [o, o];
            return (
              <option key={id} value={id}>
                {text}
              </option>
            );
          })}
        </select>
      ) : type === 'long' ? (
        <textarea rows={3} {...props} />
      ) : (
        <input type={type} {...props} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  );
}

const clean = (fields, values) =>
  Object.fromEntries(
    fields.map((f) => {
      const v = values[f.name];
      if (f.type === 'check') return [f.name, !!v];
      if (f.type === 'datetime-local') return [f.name, fromLocal(v)];
      const t = typeof v === 'string' ? v.trim() : v;
      if (t === '' || t === undefined || t === null) return [f.name, f.blank ?? null];
      return [f.name, f.type === 'number' ? Number(t) : t];
    }),
  );

/** A form built from a list of fields. `save` gets the tidied values. */
export function Form({ fields, start = {}, save, submit = 'Save', cancel, extra }) {
  const [values, set] = useState(() =>
    Object.fromEntries(
      fields.map((f) => {
        const v =
          start[f.name] ?? (f.options && Array.isArray(f.options[0]) ? f.options[0][0] : f.options?.[0]);
        return [f.name, f.type === 'datetime-local' ? toLocal(v) : v];
      }),
    ),
  );
  const [saved, setSaved] = useState(false);
  const act = useAction();
  return (
    <form
      className="form"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaved(await act.run(() => save(clean(fields, values))));
      }}
    >
      {fields.map((f) => (
        <Field
          key={f.name}
          field={f}
          value={values[f.name]}
          onChange={(v) => {
            setSaved(false);
            set({ ...values, [f.name]: v });
          }}
        />
      ))}
      <Problem>{act.error}</Problem>
      <div className="row">
        <button className="btn go" disabled={act.busy}>
          {act.busy ? 'Saving…' : submit}
        </button>
        {cancel && (
          <button type="button" className="btn" onClick={cancel}>
            Cancel
          </button>
        )}
        {extra}
        {saved && <span role="status">Saved</span>}
      </div>
    </form>
  );
}

/** Pick a seat, then as much of the place as that seat needs. */
export function RacePicker({ value, onChange }) {
  const { seat, county, cons, ward } = value;
  const pick = (label, current, options, change) => (
    <label className="field">
      <span>{label}</span>
      <select value={current} onChange={(e) => change(e.target.value)}>
        {options.map((o) => (
          <option key={o.id ?? o} value={o.id ?? o}>
            {o.label ?? o}
          </option>
        ))}
      </select>
    </label>
  );
  const inCounty = (c) => {
    const k = Object.keys(PLACES[c])[0];
    return { county: c, cons: k, ward: PLACES[c][k][0] };
  };
  return (
    <div className="grid">
      {pick('Seat', seat, SEATS, (v) => onChange({ ...value, seat: v }))}
      {seat !== 'pres' &&
        pick('County', county, Object.keys(PLACES).sort(), (v) => onChange({ seat, ...inCounty(v) }))}
      {(seat === 'mp' || seat === 'mca') &&
        pick('Constituency', cons, Object.keys(PLACES[county]), (v) =>
          onChange({ seat, county, cons: v, ward: PLACES[county][v][0] }),
        )}
      {seat === 'mca' && pick('Ward', ward, PLACES[county][cons], (v) => onChange({ ...value, ward: v }))}
    </div>
  );
}
export const FIRST_RACE = { seat: 'pres', county: 'Nairobi', cons: 'Westlands', ward: 'Kitisuru' };
