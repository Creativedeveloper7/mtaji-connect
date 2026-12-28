// Remembers viewing preferences on this device only. Names, phone numbers, votes and comments are
// deliberately left out: they live in the database. (Supabase keeps its own sign-in session.)
const KEY = 'mtaji-connect:prefs';
const SAVED = ['loc', 'dark', 'auto', 'follow', 'fol', 'saves'];

export function loadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    return Object.fromEntries(SAVED.filter((k) => k in raw).map((k) => [k, raw[k]]));
  } catch {
    return {};
  }
}

export function savePrefs(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(SAVED.map((k) => [k, state[k]]))));
  } catch {
    // Private browsing or full storage: the app still works, it just will not remember.
  }
}
