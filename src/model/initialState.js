export const INITIAL_STATE = {
  // What has loaded from the database. status: loading, ready or failed.
  live: { status: 'loading', races: [], trending: [] },
  // The signed-in person and their own choices, or null.
  mine: null,
  busy: false,
  notice: '',

  // Where we are
  screen: null,
  from: null,
  nav: 'polls',
  seat: 'pres',
  loc: { county: 'Nairobi', cons: 'Westlands', ward: 'Kitisuru' },
  focus: null, // a race opened from elsewhere, by id
  q: '',
  hits: [],
  sight: 0,
  pick: {},

  // Open panels and sheets
  open: { fields: false, poll: false },
  more: false,
  sheet: null,
  set: false,
  act: null,
  comm: false,
  pred: false,
  projects: false,
  want: null, // a leader to show once their race has loaded: { race, id }
  cmpOpen: false,
  cmpSel: [0, 1],
  locSheet: false,
  why: -1,
  sure: null, // the poll vote waiting for a second tap

  // Tabs and filters
  ptab: 'following',
  ftab: 'all',
  fpoll: 'trending',
  mcat: 'All',

  // Kept on this device
  dark: null,
  auto: true,
  follow: null,
  fol: {},
  saves: {},
  shared: {},

  // Being typed
  draft: '',
  evOpen: false,
  eRec: null,
  eTitle: '',
  eKind: 'photo',
  eFile: null,
  eLink: '',
  eNote: '',
  eDate: '',
  eErr: '',
  acct: null, // phone (sign in), new (create account), details or unverified
  gate: false,
  aPhone: '',
  aPin: '',
  aName: '',
  aHome: null,
  aErr: '',
};
