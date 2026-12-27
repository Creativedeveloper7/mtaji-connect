// Remembers viewing preferences on this device only. Names, phone numbers, PINs, ID numbers,
// votes and comments are deliberately left out: they belong on a server, not in browser storage.
const KEY = 'mtaji-connect:prefs';
const SAVED = ['region', 'loc', 'dark', 'auto', 'fol', 'saves'];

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
