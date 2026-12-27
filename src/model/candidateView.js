import { FIELD_ICONS } from '../data/fieldIcons.js';

export function pendingCandidateView(c, j, side) {
  const ICON = FIELD_ICONS,
    pillBg = side === 0 ? 'var(--green)' : 'var(--char)';
  const tag = (field) => ({
    text: 'Verified record to be added',
    meta: field + ' \u00b7 pending',
    d: ICON[field],
    g: '',
    hasG: false,
  });
  return {
    real: true,
    hasPhoto: true,
    noPhoto: false,
    name: c.name,
    first: c.short,
    party: c.party,
    poll: null,
    rank: j + 1,
    pollTag: 'Poll pending',
    color: side === 0 ? 'var(--bar)' : 'var(--charbar)',
    fg: '#ffffff',
    pillBg: pillBg,
    block: pillBg,
    f: [],
    rating: '\u2014',
    ratingSub: 'Awaiting records',
    mValue: '\u2014',
    gs: '',
    hasGs: false,
    t1: tag('Roads'),
    t2: tag('Health'),
    t3: tag('Energy'),
    pledges: [],
    noPledges: true,
    ms: 0,
    msNext: null,
    up: [],
    cm: [],
    val: 0,
    sc: [],
    pr: [],
    mIndex: '\u2014',
    actLabel: 'Actions for ' + c.name,
  };
}

export function candidateView(app, race, j, F, sd) {
  const c = race.cands[j],
    votes = app.state.votes || {};
  const side = sd === undefined ? j : sd;
  if (c.real) return pendingCandidateView(c, j, side);
  const color = side === 0 ? 'var(--bar)' : 'var(--charbar)',
    fg = '#ffffff',
    pillBg = side === 0 ? 'var(--green)' : 'var(--char)';
  const cardBg =
    'linear-gradient(' +
    (side === 0 ? 'var(--greentint), var(--greentint)' : 'var(--chartint), var(--chartint)') +
    '), var(--surface)';
  const pledges = c.pl.map((p, i) => {
    const id = race.id + '-' + j + '-' + i,
      v = votes[id];
    const yes = p.yes + (v === 'yes' ? 1 : 0),
      no = p.no + (v === 'no' ? 1 : 0),
      pct = Math.round((yes * 100) / (yes + no));
    const vote = (kind) => () => {
      if (!app.state.user) {
        app.setState({ acct: 'details', gate: true, aErr: '' });
        return;
      }
      app.setState({ votes: Object.assign({}, votes, { [id]: v === kind ? null : kind }) });
    };
    return {
      text: p.text,
      cat: p.cat,
      yes: yes.toLocaleString('en'),
      no: no.toLocaleString('en'),
      pct: pct,
      w: pct + '%',
      color: color,
      cardBg: cardBg,
      mine: v === 'yes' ? 'Back' : v === 'no' ? 'Oppose' : 'Not yet',
      backBg: v === 'yes' ? 'var(--green-press)' : 'rgba(0,0,0,0)',
      backFg: v === 'yes' ? '#ffffff' : 'var(--text)',
      oppBg: v === 'no' ? 'var(--red)' : 'rgba(0,0,0,0)',
      oppFg: v === 'no' ? '#ffffff' : 'var(--text)',
      yesOn: v === 'yes',
      noOn: v === 'no',
      voteYes: vote('yes'),
      voteNo: vote('no'),
      yesOp: v === 'no' ? 0.4 : 1,
      noOp: v === 'yes' ? 0.4 : 1,
      yesRing: v === 'yes' ? 'var(--text)' : 'rgba(0,0,0,0)',
      noRing: v === 'no' ? 'var(--text)' : 'rgba(0,0,0,0)',
    };
  });
  const ICON = FIELD_ICONS;
  const tag = (i) => ({
    text: c.ach[i].text,
    meta: c.ach[i].meta,
    d: ICON[c.ach[i].meta.split(' ')[0]] || ICON.Roads,
    g: '+' + c.g[i] + '%',
    hasG: true,
  });
  const avg = (xs) => xs.reduce((t, x) => t + x, 0) / xs.length;
  const mValue = Math.round(avg(pledges.map((p) => p.pct)));
  const rating = Math.round(0.6 * avg(c.f) + 0.4 * mValue),
    C = 2 * Math.PI * 27;
  return {
    name: c.name,
    first: c.name.split(' ')[0],
    party: c.party,
    poll: c.poll,
    rank: j + 1,
    pollTag: '#' + (j + 1) + ' \u00b7 Poll ' + c.poll + '%',
    ratingSub: 'of 100',
    hasGs: true,
    hasPhoto: false,
    noPhoto: true,
    noPledges: false,
    color: color,
    fg: fg,
    pillBg: pillBg,
    block: pillBg,
    f: c.f,
    rating: rating,
    mValue: mValue,
    dash: ((C * rating) / 100).toFixed(1) + ' ' + C.toFixed(1),
    ratingLabel: c.name + ' rating ' + rating + ' out of 100',
    fields: F.map((n, i) => ({ name: n, val: c.f[i], w: c.f[i] + '%', color: color })),
    t1: tag(0),
    t2: tag(1),
    t3: tag(2),
    gs: '+' + c.gs + '%',
    pledges: pledges,
    ms: c.ms,
    msNext: c.msNext,
    up: c.up,
    cm: c.cm,
    val: c.val,
    sc: c.sc,
    pr: c.pr,
    ev: c.ev,
    actLabel: 'Actions for ' + c.name,
  };
}
