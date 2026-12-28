import { FIELD_ICONS } from '../data/fieldIcons.js';
import { share } from './races.js';

const known = (xs) => xs.filter((x) => x !== null);
const avg = (xs) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : null);

/** One candidate as the screens show them. Anything without a record says so instead of showing a number. */
export function candidateView(race, j, side, { mine, votePledge }) {
  const c = race.cands[j];
  const color = side === 0 ? 'var(--bar)' : 'var(--charbar)',
    pillBg = side === 0 ? 'var(--green)' : 'var(--char)';
  const cardBg =
    'linear-gradient(' +
    (side === 0 ? 'var(--greentint), var(--greentint)' : 'var(--chartint), var(--chartint)') +
    '), var(--surface)';
  const poll = c.empty ? null : share(race, c);

  const pledges = c.pledges.map((p) => {
    const v = mine?.pledges[p.id],
      total = p.yes + p.no,
      pct = total ? Math.round((p.yes * 100) / total) : null;
    return {
      text: p.text,
      cat: p.cat,
      yes: p.yes.toLocaleString('en'),
      no: p.no.toLocaleString('en'),
      pct: pct,
      pctText: pct === null ? '\u2014' : pct + '%',
      w: (pct ?? 0) + '%',
      color: color,
      cardBg: cardBg,
      mine: v === true ? 'Back' : v === false ? 'Oppose' : 'Not yet',
      backBg: v === true ? 'var(--green-press)' : 'rgba(0,0,0,0)',
      backFg: v === true ? '#ffffff' : 'var(--text)',
      oppBg: v === false ? 'var(--red)' : 'rgba(0,0,0,0)',
      oppFg: v === false ? '#ffffff' : 'var(--text)',
      yesOn: v === true,
      noOn: v === false,
      voteYes: votePledge(p.id, v, true),
      voteNo: votePledge(p.id, v, false),
      yesOp: v === false ? 0.4 : 1,
      noOp: v === true ? 0.4 : 1,
      yesRing: v === true ? 'var(--text)' : 'rgba(0,0,0,0)',
      noRing: v === false ? 'var(--text)' : 'rgba(0,0,0,0)',
    };
  });

  const proven = c.records.filter((r) => r.status === 'completed' && r.is_verified);
  const tag = (i, field) =>
    proven[i]
      ? {
          text: proven[i].title,
          meta: proven[i].category + (proven[i].year ? ' \u00b7 ' + proven[i].year : ''),
          d: FIELD_ICONS[proven[i].category] || FIELD_ICONS.Roads,
        }
      : { text: 'Verified record to be added', meta: field + ' \u00b7 pending', d: FIELD_ICONS[field] };

  const mValue = avg(known(pledges.map((p) => p.pct)));
  const rated = known(c.fields);
  // Field scores count for 60% and pledge support for 40%, once people have voted on the pledges.
  const rating =
    rated.length < c.fields.length
      ? null
      : Math.round(mValue === null ? avg(rated) : 0.6 * avg(rated) + 0.4 * mValue);
  const reached = c.milestones.filter((m) => m.reached_on).length;

  return {
    id: c.id,
    empty: !!c.empty,
    photo: c.photo,
    name: c.name,
    first: c.short,
    party: c.party,
    poll: poll,
    pollTag: c.empty
      ? 'Awaiting'
      : poll === null
        ? 'Poll pending'
        : '#' + (j + 1) + ' \u00b7 Poll ' + poll + '%',
    color: color,
    pillBg: pillBg,
    block: pillBg,
    fg: '#ffffff',
    f: c.fields,
    rating: rating ?? '\u2014',
    ratingSub: rating === null ? 'Awaiting records' : 'of 100',
    mValue: mValue,
    prefs: c.prefs,
    t1: tag(0, 'Roads'),
    t2: tag(1, 'Health'),
    t3: tag(2, 'Energy'),
    pledges: pledges,
    ms: reached,
    msKnown: c.milestones.length > 0,
    msNext: c.milestones.find((m) => !m.reached_on)?.title,
    up: c.updates,
    cm: c.comments,
    val: c.validations,
    sc: c.indicators,
    pr: c.records,
    actLabel: 'Actions for ' + c.name,
  };
}
