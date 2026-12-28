import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../data/supabase.js';
import { SEATS, shapeRace } from '../model/races.js';

export { supabase };

export async function must(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export const RACE_PLACE = `id, seat, counties(name), constituencies(name, counties(name)),
  wards(name, constituencies(name, counties(name)))`;

/** "Governor, Nairobi County" for a race row fetched with RACE_PLACE. */
export function raceName(row) {
  const r = shapeRace({ ...row, candidates: [], polls: [] }, (x) => x);
  const place = {
    pres: 'Kenya',
    mp: `${r.cons}, ${r.county}`,
    mca: `${r.ward}, ${r.cons}, ${r.county}`,
  }[r.seat];
  return `${r.seatLabel}, ${place ?? r.county + ' County'}`;
}

export async function findRace(seat, at) {
  const db = SEATS.find((s) => s.id === seat).db;
  const columns = {
    pres: 'id',
    mp: 'id, constituencies!inner(name, counties!inner(name))',
    mca: 'id, wards!inner(name, constituencies!inner(name, counties!inner(name)))',
  }[seat];
  let q = supabase
    .from('races')
    .select(columns ?? 'id, counties!inner(name)')
    .eq('election_year', 2027)
    .eq('seat', db);
  if (seat === 'mp') q = q.eq('constituencies.name', at.cons).eq('constituencies.counties.name', at.county);
  else if (seat === 'mca')
    q = q
      .eq('wards.name', at.ward)
      .eq('wards.constituencies.name', at.cons)
      .eq('wards.constituencies.counties.name', at.county);
  else if (seat !== 'pres') q = q.eq('counties.name', at.county);
  return (await must(q.single())).id;
}

export function explain(error) {
  const text = error?.message || '';
  if (error?.code === '42501' || /row-level security/.test(text))
    return text.startsWith('Only') || text.startsWith('Staff') ? text : 'Your role does not allow that.';
  if (error?.code === '23505') return 'That already exists.';
  if (error?.code === '23503')
    return 'People have already voted on this, so it cannot be deleted. Unpublish it instead.';
  if (/need_source/.test(text)) return 'Add a source link before publishing.';
  if (error?.code === '23514')
    return /polls/.test(text) ? 'The closing time must be after the opening time.' : text;
  if (/invalid login/i.test(text)) return 'Wrong email or password.';
  if (/fetch|network|load failed/i.test(text)) return 'No connection. Check your internet and try again.';
  return text || 'Something went wrong. Please try again.';
}

/** Load something, with loading and error states and a way to reload. */
export function useLoad(load, deps) {
  const [state, set] = useState({ loading: true });
  const [turn, again] = useState(0);
  useEffect(() => {
    let live = true;
    load().then(
      (data) => live && set({ data }),
      (error) => live && set({ error: explain(error) }),
    );
    return () => {
      live = false;
    };
    // The caller lists what `load` depends on.
  }, [...deps, turn]);
  return { ...state, reload: useCallback(() => again((n) => n + 1), []) };
}

/** Run a change, tracking whether it is busy or failed. Resolves to true when it worked. */
export function useAction() {
  const [state, set] = useState({ busy: false, error: '' });
  const run = async (job) => {
    set({ busy: true, error: '' });
    try {
      await job();
      set({ busy: false, error: '' });
      return true;
    } catch (error) {
      set({ busy: false, error: explain(error) });
      return false;
    }
  };
  return { ...state, run };
}

/** Turn a database time into the value a datetime-local field wants, and back. */
export const toLocal = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
export const fromLocal = (text) => (text ? new Date(text).toISOString() : null);
