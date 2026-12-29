import * as api from '../data/api.js';
import PLACES from '../data/places.json';
import { candidateView } from './candidateView.js';
import { FIELDS, SEATS, ago, areaOf, day, raceFor, share } from './races.js';

/** Turns app state into everything the screens need to render. */
export function buildView(app) {
  const s = app.state;
  const { races, trending, status } = s.live;
  const mine = s.mine;
  const dark = s.dark === null || s.dark === undefined ? !!app.props.dark : s.dark;
  const loc = s.loc;
  const anchor = (c) => {
    const cs = PLACES[c],
      c0 = c === 'Nairobi' ? 'Westlands' : Object.keys(cs)[0];
    return [c0, c === 'Nairobi' ? 'Kitisuru' : cs[c0][0]];
  };
  // The races for this area, whether or not they have candidates yet.
  const LOCAL = SEATS.map((x) => raceFor(races, x.id, loc));
  const cur = races.find((r) => r.id === s.focus) || LOCAL.find((r) => r.seat === s.seat) || LOCAL[0];
  const q = (s.q || '').trim();
  const loading = status === 'loading';

  // Taking part: ask for sign-in, then the ID check, then do it.
  const needUser = (fn) => () => {
    if (mine) return fn();
    app.setState({ acct: 'phone', gate: true, aErr: '' });
  };
  const need = (fn) => () => {
    if (mine && mine.verified) return fn();
    app.setState({ acct: mine ? 'unverified' : 'phone', gate: true, aErr: '' });
  };
  const votePledge = (id, before, backs) =>
    need(() => app.run(() => api.votePledge(mine.id, id, before, backs)));
  const picks = s.pick || {},
    pr0 = picks[cur.id],
    pr = pr0 && pr0[1] < cur.count ? pr0 : [0, 1];
  const A = candidateView(cur, pr[0], 0, { mine, votePledge }),
    B = candidateView(cur, pr[1], 1, { mine, votePledge });
  // Compare only what both candidates have a score for.
  const both = (x, y) => x.map((n, i) => [n, y[i]]).filter((t) => t[0] !== null && t[1] !== null);
  const lead = (x, y) => {
    const t = both(x, y),
      a = t.filter((k) => k[0] > k[1]).length,
      b = t.filter((k) => k[1] > k[0]).length;
    if (!t.length) return null;
    return a > b
      ? A.first + ' leads ' + a + ' of ' + t.length
      : b > a
        ? B.first + ' leads ' + b + ' of ' + t.length
        : 'Level';
  };
  const open = s.open || {},
    tog = (k) => () => app.setState({ open: Object.assign({}, open, { [k]: !open[k] }) });
  const sight = s.sight ? 1 : 0,
    S = sight ? B : A,
    vKey = S.id,
    valid = !!mine?.valid[vKey];
  const start = app.props.start || 'home';
  const scr =
    s.screen ||
    (start === 'home' ? 'home' : start === 'polls' ? 'polls' : start === 'feed' ? 'feed' : 'compare');
  const isCompare = scr === 'compare',
    isDash = false,
    isPolls = scr === 'polls',
    isFeed = scr === 'feed',
    showMani = isCompare,
    showNav = showMani || isPolls || isFeed;
  const sheet = s.sheet === null || s.sheet === undefined ? start === 'manifestos' : s.sheet;
  app._view = {
    feed: isFeed && !s.act && !s.set && !s.acct,
    active: showMani,
    sheetOpen: !!sheet || !!s.act || !!s.pred || !!s.acct || !!s.evOpen || !!s.cmpOpen || !!s.projects,
    sight: sight,
    setOpen: !!s.set,
    auto: s.auto !== false,
  };
  const later = (sel) => setTimeout(() => app.scrollTo(sel), 70);
  const origin = () => {
    if (!isFeed && !isPolls) return s.from || null;
    const sc = document.querySelector('[data-scroll]');
    app._backY = sc ? sc.scrollTop : 0;
    return isFeed ? 'feed' : 'polls';
  };
  const jump = (i) => () => app.setSight(i, true);
  const navOn = s.set ? 'settings' : isPolls ? 'polls' : isFeed ? 'feed' : 'profile';
  const navItem = (id, label, d, go) => ({
    label: label,
    d: d,
    go: go,
    on: navOn === id,
    fg: navOn === id ? 'var(--text)' : 'var(--muted)',
    bar: navOn === id ? 'var(--text)' : 'rgba(0,0,0,0)',
  });
  const pill = (on) => ({
    on: on,
    bg: on ? 'var(--pill-bg)' : 'rgba(0,0,0,0)',
    fg: on ? 'var(--pill-fg)' : 'var(--text)',
    bgW: on ? '#0c0c0c' : 'rgba(0,0,0,0)',
    fgW: on ? '#ffffff' : '#0c0c0c',
  });
  const rot = (k) => (open[k] ? 'rotate(180deg)' : 'rotate(0deg)');
  const ring = (on) => (on ? '0 0 0 2px var(--text), var(--shadow)' : 'var(--shadow)');
  const toProfile = (k) => () => {
    app.setState({
      screen: 'compare',
      set: false,
      sheet: false,
      open: { fields: k === 'fields', poll: k === 'poll' },
    });
    later('[data-poll]');
  };
  const segs = (off) =>
    [0, 1, 2, 3, 4, 5].map((n) => ({ bg: n < S.ms ? 'var(--bar)' : off, cls: n < S.ms ? 'grow' : '' }));
  const extras = cur.cands.slice(0, cur.count).filter((c, i) => pr.indexOf(i) < 0);
  const redFg = dark ? '#ff8a80' : 'var(--red)';
  const AZ = Object.keys(PLACES).sort((x, y) => x.localeCompare(y));
  const areaShort = loc.ward + ', ' + loc.cons,
    areaLine = loc.ward + ' \u00b7 ' + loc.cons + ' \u00b7 ' + loc.county;
  const room = areaOf(cur);
  const setLoc = (next) =>
    app.setState({
      loc: next,
      focus: null,
      seat: s.locSheet && s.seat === 'pres' ? 'mp' : s.seat,
      q: '',
      more: false,
    });
  /** County, constituency and ward pickers that keep each other in step. */
  const placePickers = (at, put) =>
    [
      {
        label: 'County',
        value: at.county,
        opts: AZ,
        pick: (e) => {
          const c = e.target.value,
            cons = Object.keys(PLACES[c])[0];
          put({ county: c, cons: cons, ward: PLACES[c][cons][0] });
        },
      },
      {
        label: 'Constituency',
        value: at.cons,
        opts: Object.keys(PLACES[at.county]),
        pick: (e) =>
          put({ county: at.county, cons: e.target.value, ward: PLACES[at.county][e.target.value][0] }),
      },
      {
        label: 'Ward',
        value: at.ward,
        opts: PLACES[at.county][at.cons],
        pick: (e) => put({ county: at.county, cons: at.cons, ward: e.target.value }),
      },
    ].map((o) => Object.assign(o, { opts: o.opts.map((n) => ({ name: n })) }));
  const locs = placePickers(loc, setLoc);
  const OFF = {
    pres: ['Policy implementation', 'National'],
    mp: ['Parliamentary participation', 'Constituency'],
    mca: ['County assembly participation', 'Ward'],
    gov: ['County service delivery', 'County'],
    sen: ['Oversight and legislation', 'County'],
    wr: ['Oversight and legislation', 'County'],
  }[cur.seat] || ['Official participation', 'Area'];
  const SCD = [
    [
      'Development delivery',
      'Completed projects as a share of all tracked projects, counting only those with verified evidence.',
    ],
    [
      'Manifesto implementation',
      'Earlier pledges with verified delivery, divided by all earlier pledges on record.',
    ],
    ['Public engagement', 'Verified public meetings held and replies given in this area\u2019s discussion.'],
    [OFF[0], 'Attendance and contributions taken from the official record for this office.'],
    [
      'Accountability and transparency',
      'Share of this candidate\u2019s records that carry a source and pass verification.',
    ],
  ];
  const val = (n) => (n === null ? '\u2014' : n),
    wid = (n) => (n ?? 0) + '%';
  const scLead = lead(A.sc, B.sc);
  const sc = {
    scope: OFF[1] + ' office',
    note: scLead ? 'Scores out of 100' : 'Awaiting records',
    hint: scLead || 'Five indicators \u00b7 awaiting verified records',
    foot: 'Each indicator is worked out on its own from verified records. Tap one to see how.',
    rows: SCD.map((x, i) => ({
      name: x[0],
      how: x[1],
      open: s.why === i,
      rot: s.why === i ? 'rotate(180deg)' : 'rotate(0deg)',
      tog: () => app.setState({ why: s.why === i ? -1 : i }),
      vals: A.sc[i] === null && B.sc[i] === null ? '\u2014' : val(A.sc[i]) + ' \u00b7 ' + val(B.sc[i]),
      aW: wid(A.sc[i]),
      bW: wid(B.sc[i]),
      label:
        A.sc[i] === null && B.sc[i] === null
          ? x[0] + ': no verified records yet'
          : x[0] + ': ' + A.first + ' ' + val(A.sc[i]) + ', ' + B.first + ' ' + val(B.sc[i]),
    })),
  };
  const ST = {
    completed: ['Completed', 'var(--greentint)', 'var(--pos-text)'],
    ongoing: ['Ongoing', 'var(--surface2)', 'var(--text)'],
    stalled: ['Stalled', 'rgba(187,0,0,0.12)', redFg],
    promised: ['Promised', 'var(--surface2)', 'var(--muted)'],
  };
  const EV = {
    pending: ['Under review', '#f5c400', '#0c0c0c'],
    accepted: ['Accepted', 'var(--greentint)', 'var(--pos-text)'],
    rejected: ['Not accepted', 'rgba(187,0,0,0.12)', redFg],
  };
  const subs = mine ? mine.evidence.filter((x) => x.candidate_id === vKey) : [];
  const KIND = { photo: 'Photo', doc: 'Document', link: 'Link' };
  const host = (url) => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };
  const subRows = subs.map((x) => ({
    text: x.title,
    status: EV[x.status][0],
    stBg: EV[x.status][1],
    stFg: EV[x.status][2],
    meta: 'Your submission' + (x.seen_on ? ' \u00b7 ' + day(x.seen_on) : ''),
    ver: x.status === 'pending' ? 'Citizen-submitted, under review' : x.review_note || 'Reviewed',
    verFg: 'var(--text)',
    src: KIND[x.kind] + ' \u00b7 \u201c' + x.note + '\u201d',
    flagged: false,
    flagLabel: 'Withdraw',
    flag: x.status === 'pending' ? () => app.run(() => api.withdrawEvidence(mine.id, x)) : null,
  }));
  const recRows = S.pr.map((p) => {
    const on = !!mine?.flags[p.id];
    return {
      text: p.title,
      status: ST[p.status][0],
      stBg: ST[p.status][1],
      stFg: ST[p.status][2],
      meta: p.category + (p.year ? ' \u00b7 ' + p.year : ''),
      ver: p.is_verified ? 'Verified' : 'Not independently verified',
      verFg: p.is_verified ? 'var(--pos-text)' : 'var(--muted)',
      src: 'Source: ' + host(p.source_url),
      href: p.source_url,
      flagged: on,
      flagLabel: on ? 'Flagged' : 'Flag',
      flag: need(() => app.run(() => api.flagRecord(mine.id, p.id, !on))),
    };
  });
  const waiting = subs.filter((x) => x.status === 'pending').length;
  const tr = {
    count:
      (S.pr.length ? S.pr.length + (S.pr.length === 1 ? ' record' : ' records') : 'No records') +
      (waiting ? ' \u00b7 ' + waiting + ' in review' : ''),
    sub: S.empty ? room : S.first + ' \u00b7 ' + room,
    empty: !S.pr.length && !subs.length,
    sent: waiting > 0,
    canSubmit: !S.empty,
    submitLabel: subs.length ? 'Submit More Evidence' : 'Submit Evidence',
    rows: subRows.concat(recRows),
    submit: need(() =>
      app.setState({
        evOpen: true,
        eRec: S.pr.length ? null : 'new',
        eTitle: '',
        eKind: 'photo',
        eFile: null,
        eLink: '',
        eNote: '',
        eDate: '',
        eErr: '',
      }),
    ),
  };
  const eRec = s.eRec,
    eKind = KIND[s.eKind] ? s.eKind : 'photo',
    eSet = (k) => (e) => app.setState({ [k]: e.target.value, eErr: '' }),
    eFail = (msg) => app.setState({ eErr: msg });
  const eOpt = (id, label) => ({
    label: label,
    on: eRec === id,
    bg: eRec === id ? 'var(--pill-bg)' : 'rgba(0,0,0,0)',
    fg: eRec === id ? 'var(--pill-fg)' : 'var(--text)',
    pick: () => app.setState({ eRec: id, eErr: '' }),
  });
  const evf = {
    sub: S.name + ' \u00b7 ' + room,
    recs: S.pr.map((x) => eOpt(x.id, x.title)).concat([eOpt('new', 'A new record')]),
    isNew: eRec === 'new',
    title: s.eTitle || '',
    onTitle: eSet('eTitle'),
    kinds: ['photo', 'doc', 'link'].map((k) => ({
      label: KIND[k],
      on: k === eKind,
      bg: k === eKind ? 'var(--pill-bg)' : 'rgba(0,0,0,0)',
      fg: k === eKind ? 'var(--pill-fg)' : 'var(--text)',
      pick: () => app.setState({ eKind: k, eFile: null, eErr: '' }),
    })),
    isFile: eKind !== 'link',
    isLink: eKind === 'link',
    accept: eKind === 'photo' ? 'image/jpeg,image/png,image/webp' : '.pdf,image/jpeg,image/png,image/webp',
    fileAria: eKind === 'photo' ? 'Attach a photo' : 'Attach a document',
    fileLabel: s.eFile ? s.eFile.name : eKind === 'photo' ? 'Attach A Photo' : 'Attach A Document',
    fileRing: s.eFile ? 'var(--green)' : 'var(--line)',
    onFile: (e) => {
      const f = e.target.files && e.target.files[0];
      app.setState({ eFile: f || null, eErr: '' });
    },
    link: s.eLink || '',
    onLink: eSet('eLink'),
    note: s.eNote || '',
    onNote: eSet('eNote'),
    date: s.eDate || '',
    onDate: eSet('eDate'),
    where: areaShort,
    hasErr: !!s.eErr,
    err: s.eErr || '',
    errFg: redFg,
    busy: s.busy,
    close: () => app.setState({ evOpen: false, eErr: '' }),
    go: () => {
      const title =
          eRec === 'new'
            ? (s.eTitle || '').trim()
            : eRec === null || eRec === undefined
              ? ''
              : S.pr.find((x) => x.id === eRec).title,
        link = (s.eLink || '').trim(),
        note = (s.eNote || '').trim();
      if (eRec === null || eRec === undefined) return eFail('Choose the record this is about.');
      if (title.length < 4) return eFail('Name the project or commitment.');
      if (eKind === 'link' ? !/^https?:\/\/\S+\.\S+/.test(link) : !s.eFile)
        return eFail(
          eKind === 'link'
            ? 'Paste a full link, starting with https://'
            : eKind === 'photo'
              ? 'Attach a photo.'
              : 'Attach a document.',
        );
      if (note.length < 10) return eFail('Add a short note on what this shows.');
      const row = {
        candidate_id: S.id,
        track_record_id: eRec === 'new' ? null : eRec,
        title: title,
        kind: eKind,
        link_url: eKind === 'link' ? link : null,
        note: note,
        seen_on: s.eDate || null,
        file: eKind === 'link' ? null : s.eFile,
      };
      app.run(
        () => api.sendEvidence(mine.id, row),
        () => {
          app.setState({ evOpen: false, eErr: '', open: Object.assign({}, open, { track: true }) });
          later('[data-track]');
        },
        'eErr',
      );
    },
  };
  const KINDS = { report: 'Report', announcement: 'Announcement', upcoming: 'Upcoming' };
  const when = (u) => (u.kind === 'upcoming' && u.happens_at ? day(u.happens_at) : ago(u.created_at));
  const ups = S.up.slice(0, 3).map((u) => ({
    text: u.title,
    meta: KINDS[u.kind] + ' \u00b7 ' + when(u),
    src: 'Official channel',
  }));
  const cms = S.cm.slice(0, 3).map((c) => ({
    text: c.body,
    meta: c.author_name + ' \u00b7 ' + ago(c.created_at),
    ini: c.author_name.charAt(0).toUpperCase(),
  }));
  const act = s.act,
    fols = s.fol || {},
    folOn = !!fols[vKey];
  const openAct = (kind, i) => () => {
    if (i !== undefined && i !== sight) app.setSight(i, true);
    app._hold = Date.now() + 12000;
    app.setState({ act: kind, comm: false });
  };
  const toFeed = () => {
    app.setState({ from: origin(), act: null, screen: 'compare', nav: 'feed', sheet: false, set: false });
    later('[data-feed]');
  };
  const focusC = () =>
    setTimeout(() => {
      const f = document.querySelector('[data-compose]');
      if (f) f.focus();
    }, 60);
  const ai = (label, sub, dd, go, on) => ({
    label: label,
    sub: sub,
    d: dd,
    go: go,
    on: !!on,
    bg: on ? 'var(--green)' : 'var(--surface2)',
    fg: on ? '#ffffff' : 'var(--text)',
  });
  const actV = {
    kicker: act === 'ups' ? 'Recent updates' : act === 'cms' ? 'Discussion' : 'Candidate',
    title: S.name,
    room: room + ' discussion',
    ph: act === 'ups' ? 'Comment on this update' : 'Write a comment',
    bridge:
      'Posts stay on Mtaji Connect until this candidate\u2019s authorised WhatsApp channel is connected.',
    items: [
      ai(
        folOn ? 'Following ' + S.first : 'Follow ' + S.first,
        'Updates and poll changes show in your feed.',
        'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
        () => app.setState({ fol: Object.assign({}, fols, { [vKey]: !folOn }) }),
        folOn,
      ),
      ai('Join The Discussion', room, 'M5 5h14v10h-9l-5 4z', toFeed),
      ai(
        act === 'ups' ? 'Comment On This Update' : 'Start A Conversation',
        'Write below, then post.',
        'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
        focusC,
      ),
      ai(
        'View Community',
        s.comm
          ? 'WhatsApp community not connected yet. It needs this candidate\u2019s authorised channel.'
          : 'WhatsApp community for ' + room,
        'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5M16 4.5a3 3 0 0 1 0 5.5M17.5 14.5c1.8.6 3 2 3.5 4.5',
        () => app.setState({ comm: !s.comm }),
        s.comm,
      ),
    ],
  };
  const post = () => {
    const t = (s.draft || '').trim();
    if (!t) return focusC();
    need(() =>
      app.run(
        () => api.addComment(S.id, t),
        () => {
          app.setState({
            draft: '',
            from: origin(),
            act: null,
            screen: 'compare',
            nav: 'feed',
            set: false,
            sheet: false,
          });
          later('[data-feed]');
        },
      ),
    )();
  };
  const pick = mine?.prefs[cur.id];
  const prefTotal = A.prefs + B.prefs;
  const catsAll = ['All'].concat(
    A.pledges
      .concat(B.pledges)
      .map((x) => x.cat)
      .filter((c, i, xs) => xs.indexOf(c) === i),
  );
  const mcat = catsAll.indexOf(s.mcat) >= 0 ? s.mcat : 'All';
  const pairM = [A, B].map((c) => {
    const shown = mcat === 'All' ? c.pledges : c.pledges.filter((x) => x.cat === mcat);
    return Object.assign({}, c, {
      // Needs both pledge votes and preferences: half a formula would mislead.
      mIndex:
        c.mValue === null || !prefTotal
          ? '\u2014'
          : Math.round(0.7 * c.mValue + (0.3 * c.prefs * 100) / prefTotal),
      pledges: shown,
      noPledges: !shown.length,
    });
  });
  const mf = {
    show: A.pledges.length > 0 && B.pledges.length > 0,
    ask: 'Which manifesto fits ' + room + ' best?',
    how: 'Strength index = 70% pledge backing + 30% manifesto preference. One choice each per citizen. It measures support, not delivery.',
    opts: [A, B].map((c, i) => ({
      label: c.first,
      on: pick === c.id,
      bg: pick === c.id ? (i ? 'var(--char)' : 'var(--green)') : 'rgba(0,0,0,0)',
      fg: pick === c.id ? '#ffffff' : 'var(--text)',
      pick: need(() => app.run(() => api.preferManifesto(mine.id, cur.id, pick, c.id))),
    })),
    cats: catsAll.map((c) => ({
      label: c,
      on: c === mcat,
      bg: c === mcat ? 'var(--pill-bg)' : 'rgba(0,0,0,0)',
      fg: c === mcat ? 'var(--pill-fg)' : 'var(--text)',
      pick: () => app.setState({ mcat: c }),
    })),
  };
  // Followed polls are kept on this device. The presidential race is followed to begin with.
  const presId = LOCAL[0].id;
  const follow = s.follow || (presId ? { [presId]: true } : {});
  const setFollow = (r) => () =>
    app.setState({ follow: Object.assign({}, follow, { [r.id]: !follow[r.id] }) });
  const goRace = (r, more) => {
    app.setState(
      Object.assign(
        {
          from: origin(),
          screen: 'compare',
          seat: r.seat,
          focus: r.id,
          q: '',
          sight: 0,
          sheet: false,
          set: false,
        },
        more,
      ),
    );
  };
  const openPoll = (r) => () => {
    goRace(r, { open: { fields: false, poll: true } });
    later('[data-poll]');
  };
  const PST = {
    open: ['Active', 'var(--greentint)', 'var(--pos-text)'],
    upcoming: ['Upcoming', '#f5c400', '#0c0c0c'],
    closed: ['Closed', 'var(--surface2)', 'var(--muted)'],
    none: ['Not open', 'var(--surface2)', 'var(--muted)'],
  };
  const responses = (n) => n.toLocaleString('en') + (n === 1 ? ' response' : ' responses');
  const pollStats = (p) =>
    !p
      ? 'No poll is open for this race yet.'
      : p.status === 'upcoming'
        ? 'Opens ' + day(p.opens)
        : (p.total ? responses(p.total) : 'No votes yet') +
          ' \u00b7 ' +
          (p.status === 'open' ? 'closes ' : 'closed ') +
          day(p.closes);
  const pcard = (r) => {
    const p = r.poll,
      st = PST[p ? p.status : 'none'],
      voted = p ? mine?.votes[p.id] : undefined,
      fo = !!follow[r.id],
      rg = !!(p && mine?.registered[p.id]),
      real = r.cands.slice(0, r.count);
    const btn = (on) => (on ? ['var(--pill-bg)', 'var(--pill-fg)'] : ['rgba(0,0,0,0)', 'var(--text)']);
    return {
      title: r.seatLabel + ' Poll',
      where: areaOf(r),
      status: st[0],
      stBg: st[1],
      stFg: st[2],
      rows: r.cands.slice(0, 2).map((c, i) => {
        const n = c.empty ? null : share(r, c);
        return {
          name: c.name,
          pct: n === null ? '\u2014' : n + '%',
          w: wid(n),
          color: i ? 'var(--charbar)' : 'var(--bar)',
        };
      }),
      stats: pollStats(p) + (r.count > 2 ? ' \u00b7 top 2 of ' + r.count : ''),
      voting: !!p && p.status === 'open' && voted === undefined && r.count > 1,
      voted: voted !== undefined,
      mine:
        'Your vote: ' + (r.cands.find((c) => c.id === voted)?.short || 'recorded') + '. One vote per poll.',
      // A vote is final, so it takes a second tap.
      opts: real.map((c) => {
        const sure = s.sure === p?.id + '-' + c.id;
        return {
          sure: sure,
          label: (sure ? 'Confirm ' : 'Vote ') + c.short,
          pick: need(() =>
            sure
              ? app.run(
                  () => api.votePoll(p.id, r.id, c.id),
                  () => app.setState({ sure: null }),
                )
              : app.setState({ sure: p.id + '-' + c.id }),
          ),
        };
      }),
      sure: !!p && !!s.sure && s.sure.startsWith(p.id + '-'),
      following: fo,
      fLabel: fo ? 'Following' : 'Follow',
      fBg: btn(fo)[0],
      fFg: btn(fo)[1],
      follow: setFollow(r),
      canRegister: !!p && p.status === 'upcoming',
      registered: rg,
      rLabel: rg ? 'Registered' : 'Register',
      rBg: btn(rg)[0],
      rFg: btn(rg)[1],
      register: needUser(() => app.run(() => api.register(mine.id, p.id, !rg))),
      openLabel: 'Open ' + r.seatLabel + ' poll, ' + areaOf(r),
      open: openPoll(r),
    };
  };
  const has = (map) => (r) => !!r.poll && !!mine && mine[map][r.poll.id] !== undefined;
  const LISTS = {
    following: races.filter((r) => follow[r.id]),
    voted: races.filter(has('votes')),
    registered: races.filter(has('registered')),
    completed: races.filter((r) => r.poll?.status === 'closed' && (follow[r.id] || has('votes')(r))),
  };
  const TABS = [
    [
      'following',
      'Following',
      'You are not following any polls yet.',
      'Follow a poll to track its standings without voting.',
    ],
    ['voted', 'Voted', 'You have not voted in a poll yet.', 'Your votes show here. One vote per poll.'],
    ['registered', 'Registered', 'No registrations yet.', 'Register for a poll to take part when it opens.'],
    [
      'completed',
      'Completed',
      'No closed polls yet.',
      'Polls you followed or voted in move here when they close.',
    ],
  ];
  const ptab = LISTS[s.ptab] ? s.ptab : 'following',
    tabDef = TABS.find((t) => t[0] === ptab),
    list = LISTS[ptab];
  const moreP = ptab === 'following' ? LOCAL.filter((r) => r.id && !follow[r.id]) : [];
  const pv = {
    area: areaLine,
    empty: !list.length,
    emptyTitle: loading ? 'Loading polls\u2026' : tabDef[2],
    emptySub: loading ? '' : tabDef[3],
    cards: list.map(pcard),
    more: moreP.map(pcard),
    hasMore: moreP.length > 0,
    tabs: TABS.map((t) => {
      const on = t[0] === ptab;
      return {
        label: t[1],
        n: LISTS[t[0]].length,
        on: on,
        bg: on ? 'var(--pill-bg)' : 'var(--surface)',
        fg: on ? 'var(--pill-fg)' : 'var(--text)',
        nBg: on ? 'rgba(128,128,128,0.35)' : 'var(--surface2)',
        nFg: on ? 'var(--pill-fg)' : 'var(--muted)',
        pick: () => app.setState({ ptab: t[0] }),
      };
    }),
  };
  const saves = s.saves || {},
    shared = s.shared || {};
  const num = (n) => (n > 0 ? n.toLocaleString('en') : '');
  const goProfile = (r, j) => () => {
    goRace(r, { pick: Object.assign({}, picks, { [r.id]: null }), sight: Math.min(j, 1) });
    later(null);
  };
  const goTalk = (r, j) => () =>
    app.setState({
      pick: Object.assign({}, picks, { [r.id]: null }),
      seat: r.seat,
      focus: r.id,
      q: '',
      sight: Math.min(j, 1),
      act: 'cms',
      comm: false,
    });
  const fbar = (id, text, likes, comments, onComment) => {
    const lk = !!mine?.likes[id],
      sv = !!saves[id],
      sh = !!shared[id];
    return {
      cN: num(comments),
      sN: '',
      lN: num(likes),
      liked: lk,
      saved: sv,
      shared: sh,
      likeFg: lk ? redFg : 'var(--muted)',
      likeFill: lk ? redFg : 'none',
      saveFg: sv ? 'var(--text)' : 'var(--muted)',
      saveFill: sv ? 'currentColor' : 'none',
      shareFg: sh ? 'var(--pos-text)' : 'var(--muted)',
      saveLabel: sv ? 'Saved' : 'Save',
      comment: onComment,
      like: needUser(() => app.run(() => api.like(mine.id, id, !lk))),
      save: () => app.setState({ saves: Object.assign({}, saves, { [id]: !sv }) }),
      share: () => {
        app.setState({ shared: Object.assign({}, shared, { [id]: true }) });
        if (navigator.share)
          navigator.share({ title: 'Mtaji Connect', text: text, url: location.origin }).catch(() => {});
      },
    };
  };
  const frow = (r, i) => {
    const [x, y] = r.cands,
      fo = !!follow[r.id],
      xs = share(r, x),
      ys = share(r, y),
      pct = (n) => (n === null ? '\u2014' : n + '%');
    return Object.assign(
      fbar('poll-' + r.poll.id, r.seatLabel + ' poll, ' + areaOf(r), r.poll.likes, 0, goTalk(r, 0)),
      {
        rank: String(i + 1),
        title: r.seatLabel + ' Poll',
        where: areaOf(r),
        stat: pollStats(r.poll),
        line: x.short + ' ' + pct(xs) + ' \u00b7 ' + y.short + ' ' + pct(ys),
        w: xs === null || xs + ys === 0 ? '0%' : Math.round((xs * 100) / (xs + ys)) + '%',
        barBg: xs === null ? 'var(--surface2)' : 'var(--charbar)',
        openLabel: 'Open ' + r.seatLabel + ' poll, ' + areaOf(r),
        open: openPoll(r),
        saved: fo,
        saveFg: fo ? 'var(--text)' : 'var(--muted)',
        saveFill: fo ? 'currentColor' : 'none',
        saveLabel: fo ? 'Following this poll' : 'Follow this poll',
        save: setFollow(r),
      },
    );
  };
  const fpoll = s.fpoll === 'recent' ? 'recent' : 'trending';
  const fpolls = (
    fpoll === 'trending'
      ? trending.map((id) => races.find((r) => r.id === id)).filter((r) => r?.poll)
      : LOCAL.filter((r) => r.poll).sort((x, y) => y.poll.opens - x.poll.opens)
  )
    .slice(0, 4)
    .map(frow);
  const pool = LOCAL.flatMap((r) =>
    r.cands.slice(0, r.count).flatMap((c, j) => {
      const base = { open: goProfile(r, j), ctx: c.name + ' \u00b7 ' + r.seatLabel + ' \u00b7 ' + areaOf(r) };
      return c.updates
        .map((u) =>
          Object.assign(fbar('u' + u.id, u.title, u.likes, c.comments.length, goTalk(r, j)), base, {
            id: 'u' + u.id,
            at: u.created_at,
            type: 'u',
            who: c.name,
            ini: c.short.charAt(0),
            avBg: j ? 'var(--char)' : 'var(--green)',
            avFg: '#ffffff',
            tag: KINDS[u.kind],
            meta: 'Official channel \u00b7 ' + when(u),
            text: u.title,
            more: u.body,
          }),
        )
        .concat(
          c.comments.map((m) =>
            Object.assign(fbar('c' + m.id, m.body, m.likes, 0, goTalk(r, j)), base, {
              id: 'c' + m.id,
              at: m.created_at,
              type: 'c',
              who: m.author_name,
              ini: m.author_name.charAt(0).toUpperCase(),
              avBg: 'var(--surface2)',
              avFg: 'var(--text)',
              tag: 'Comment',
              meta: ago(m.created_at),
              text: m.body,
              more: 'In the ' + areaOf(r) + ' discussion.',
            }),
          ),
        );
    }),
  ).sort((x, y) => (x.at < y.at ? 1 : -1));
  const FT = [
    ['all', 'All', 'Nothing here yet.', 'Updates and comments from your area show here.'],
    [
      'updates',
      'Updates',
      'No updates yet.',
      'Updates show here only from a candidate\u2019s authorised channel.',
    ],
    ['comments', 'Comments', 'No comments yet.', 'Start a discussion from any candidate\u2019s page.'],
    ['saved', 'Saved', 'Nothing saved yet.', 'Tap the bookmark on a post to keep it here.'],
  ];
  const ftab = FT.some((t) => t[0] === s.ftab) ? s.ftab : 'all',
    ftDef = FT.find((t) => t[0] === ftab);
  const fposts = (
    ftab === 'saved'
      ? pool.filter((x) => saves[x.id])
      : ftab === 'updates'
        ? pool.filter((x) => x.type === 'u')
        : ftab === 'comments'
          ? pool.filter((x) => x.type === 'c')
          : pool
  ).slice(0, 20);
  const onOff = (on) => ({
    on: on,
    bg: on ? 'var(--pill-bg)' : 'var(--surface)',
    fg: on ? 'var(--pill-fg)' : 'var(--text)',
  });
  const fv = {
    polls: fpolls,
    posts: fposts,
    empty: !fposts.length,
    pollsEmpty: loading
      ? 'Loading polls\u2026'
      : fpolls.length
        ? ''
        : 'No polls are open yet. They show here as soon as they are.',
    emptyTitle: loading ? 'Loading\u2026' : ftDef[2],
    emptySub: loading ? '' : ftDef[3],
    live:
      fpoll === 'trending'
        ? 'Open polls across Kenya, most votes first.'
        : 'Newest first: Kenya, then ' + loc.county + '.',
    ptabs: [
      ['trending', 'Trending'],
      ['recent', 'Recent'],
    ].map((t) =>
      Object.assign(onOff(t[0] === fpoll), {
        label: t[1],
        bg: t[0] === fpoll ? 'var(--pill-bg)' : 'rgba(0,0,0,0)',
        pick: () => app.setState({ fpoll: t[0] }),
      }),
    ),
    chips: FT.map((t) =>
      Object.assign(onOff(t[0] === ftab), { label: t[1], pick: () => app.setState({ ftab: t[0] }) }),
    ),
  };
  const step = s.acct,
    isEntry = step === 'phone' || step === 'new';
  const openAcct = (to) => () => app.setState({ acct: to, gate: false, aErr: '', aPin: '' });
  const editProfile = () =>
    app.setState({
      acct: 'details',
      gate: false,
      aErr: '',
      aName: mine.name === 'Citizen' ? '' : mine.name,
      aHome: mine.home || loc,
    });
  const fail = (msg) => app.setState({ aErr: msg });
  const me = {
    signedIn: !!mine,
    signedOut: !mine,
    verified: !!mine?.verified,
    name: mine ? mine.name : 'Guest',
    ini: mine ? mine.name.charAt(0).toUpperCase() : '',
    status: mine?.verified ? 'Verified ID holder' : mine ? 'ID not checked yet' : 'Not signed in',
    stBg: mine?.verified ? 'var(--greentint)' : 'var(--surface2)',
    stFg: mine?.verified ? 'var(--pos-text)' : 'var(--muted)',
    avBg: mine ? 'var(--green)' : 'var(--surface2)',
    avFg: mine ? '#ffffff' : 'var(--muted)',
    note: !mine
      ? 'Sign in or create an account to register for polls and like posts.'
      : mine.verified
        ? 'You can vote, comment and validate in ' +
          (mine.home ? mine.home.ward + ', ' + mine.home.cons : 'your area') +
          '.'
        : 'Voting and commenting open to you once your national ID has been checked.',
    login: openAcct('phone'),
    edit: editProfile,
    logout: () => app.run(() => api.signOut()),
  };
  const AC = {
    phone: ['Account', 'Sign In', 'Use your phone number and your PIN.', 'Sign In'],
    new: [
      'Account',
      'Create Your Account',
      'Choose a secret PIN of at least 6 digits. You need it each time you sign in.',
      'Create Account',
    ],
    details: [
      'Your profile',
      'Your Name And Home Area',
      'Use your name as it appears on your national ID. Others see only your first name.',
      'Save',
    ],
    unverified: [
      'Almost there',
      'ID Checks Are Not Open Yet',
      'One account per national ID keeps every vote real. Until ID checks open, you can follow polls, register for them and like posts.',
      'Got It',
    ],
  }[step] || ['', '', '', ''];
  const acGo = () => {
    if (s.busy) return;
    if (isEntry) {
      const phone = api.toPhone(s.aPhone),
        pin = s.aPin.trim();
      if (!phone) return fail('Enter a valid phone number, like 0712 345 678.');
      const problem = step === 'new' ? api.weakPin(pin, phone) : pin ? null : 'Enter your PIN.';
      if (problem) return fail(problem);
      return app.enter(step === 'new' ? api.createAccount : api.signIn, phone, pin);
    }
    if (step === 'details') {
      const name = s.aName.trim();
      if (name.length < 3) return fail('Enter your full name as it appears on your ID.');
      return app.run(
        () => api.saveProfile(mine.id, name, s.aHome),
        () => app.setState({ acct: null, gate: false, loc: s.aHome, focus: null }),
        'aErr',
      );
    }
    app.setState({ acct: null, gate: false, aErr: '' });
  };
  const set1 = (k) => (e) => app.setState({ [k]: e.target.value, aErr: '' });
  const ac = {
    kicker: AC[0],
    title: AC[1],
    sub: AC[2],
    cta: s.busy ? 'One Moment\u2026' : AC[3],
    altLabel: step === 'new' ? 'I Already Have An Account' : 'New Here? Create An Account',
    hasAlt: isEntry,
    alt: () => app.setState({ acct: step === 'new' ? 'phone' : 'new', aErr: '' }),
    go: acGo,
    close: () => app.setState({ acct: null, gate: false, aErr: '', aPin: '' }),
    gate: !!s.gate && isEntry,
    isEntry: isEntry,
    isNew: step === 'new',
    isDetails: step === 'details',
    name: s.aName,
    phone: s.aPhone,
    pin: s.aPin,
    onName: set1('aName'),
    onPhone: set1('aPhone'),
    onPin: set1('aPin'),
    home: step === 'details' ? placePickers(s.aHome, (at) => app.setState({ aHome: at, aErr: '' })) : [],
    hasErr: !!s.aErr,
    err: s.aErr,
    errFg: redFg,
    foot:
      step === 'details'
        ? 'Your home area decides which races you can vote in.'
        : step === 'unverified'
          ? ''
          : 'Your phone number is never shown to anyone. Never share your PIN: we will not ask you for it.',
  };
  const qq = q.toLowerCase();
  if (!app._places) {
    const cA = [],
      kA = [],
      wA = [];
    Object.keys(PLACES).forEach((c) => {
      cA.push({ l: c.toLowerCase(), name: c, sub: 'County', county: c });
      Object.keys(PLACES[c]).forEach((k) => {
        kA.push({ l: k.toLowerCase(), name: k, sub: 'Constituency \u00b7 ' + c, county: c, cons: k });
        PLACES[c][k].forEach((w) =>
          wA.push({
            l: w.toLowerCase(),
            name: w,
            sub: 'Ward \u00b7 ' + k + ', ' + c,
            county: c,
            cons: k,
            ward: w,
          }),
        );
      });
    });
    app._places = cA.concat(kA, wA);
  }
  const found =
    qq.length < 2
      ? []
      : app._places
          .filter((x) => x.l.indexOf(qq) === 0)
          .concat(app._places.filter((x) => x.l.indexOf(qq) > 0))
          .slice(0, 5);
  const sugs =
    scr !== 'home'
      ? []
      : found.map((x) => ({
          name: x.name,
          sub: x.sub,
          pick: () => {
            const an = anchor(x.county),
              cons = x.cons || an[0];
            app.setState({
              loc: {
                county: x.county,
                cons: cons,
                ward: x.ward || (x.cons ? PLACES[x.county][cons][0] : an[1]),
              },
              focus: null,
              seat: x.ward ? 'mca' : x.cons ? 'mp' : 'gov',
              q: '',
              more: false,
            });
          },
        }));
  // Candidates and seats that match come before places.
  if (scr === 'home' && qq.length > 1) {
    const at = (r) => ({ focus: r.id, seat: r.seat, q: '', more: false });
    const seats = SEATS.filter((x) => x.label.toLowerCase().startsWith(qq)).map((x) => ({
      name: x.label,
      sub: areaOf(LOCAL.find((r) => r.seat === x.id)),
      pick: () => app.setState({ seat: x.id, focus: null, q: '' }),
    }));
    const people = (s.hits || []).map((h) => ({
      name: h.name,
      sub: h.race.seatLabel + ' \u00b7 ' + areaOf(h.race),
      pick: () => app.setState(at(h.race)),
    }));
    sugs.unshift(...people, ...seats);
    sugs.length = Math.min(sugs.length, 6);
  }
  const nC = cur.count,
    sel = (s.cmpSel || []).filter((i) => i < nC),
    ready = sel.length === 2,
    ord = sel.slice().sort((x, y) => x - y);
  const short = (c) => c.short;
  const cmp = {
    show: nC > 2,
    many: nC > 2,
    line: 'Comparing #' + (pr[0] + 1) + ' and #' + (pr[1] + 1) + ' of ' + nC,
    sub: cur.seatLabel + ' \u00b7 ' + room + ' \u00b7 ' + nC + ' candidates',
    hint:
      nC > 2
        ? 'Pick any two. Ranked by current poll standing.'
        : 'Only two candidates are on file for this race. Others appear here once they are added with a source.',
    cta: ready
      ? 'Compare ' + short(cur.cands[ord[0]]) + ' And ' + short(cur.cands[ord[1]])
      : 'Pick Two Candidates',
    goBg: ready ? 'var(--green)' : 'var(--surface2)',
    goFg: ready ? '#ffffff' : 'var(--muted)',
    open: () => app.setState({ cmpOpen: true, cmpSel: pr.slice(), more: false }),
    close: () => app.setState({ cmpOpen: false }),
    go: () => {
      if (!ready) return;
      app._hold = Date.now() + 12000;
      app.setState({ pick: Object.assign({}, picks, { [cur.id]: ord }), cmpOpen: false, sight: 0 });
      const rail = document.querySelector('[data-rail]');
      if (rail) rail.scrollTo({ left: 0, behavior: 'auto' });
    },
    rows: cur.cands.slice(0, nC).map((c, i) => {
      const on = sel.indexOf(i) >= 0,
        firstPick = on && i === ord[0];
      return {
        rank: String(i + 1),
        name: c.name,
        party: c.party,
        poll: share(cur, c) === null ? '\u2014' : share(cur, c) + '%',
        on: on,
        tag: on ? (firstPick ? 'First' : 'Second') : '',
        tagFg: firstPick ? 'var(--pos-text)' : 'var(--text)',
        rkBg: on ? (firstPick ? 'var(--green)' : 'var(--char)') : 'var(--surface2)',
        rkFg: on ? '#ffffff' : 'var(--text)',
        ring: on ? '0 0 0 2px var(--text), var(--shadow)' : 'var(--shadow)',
        pick: () =>
          app.setState({
            cmpSel: on ? sel.filter((x) => x !== i) : sel.length < 2 ? sel.concat([i]) : [sel[1], i],
          }),
      };
    }),
  };
  const extra = {
    cmp: cmp,
    cmpOpen: !!s.cmpOpen,
    evf: evf,
    evOpen: showNav && !!s.evOpen,
    me: me,
    ac: ac,
    acctOpen: !!step,
    fv: fv,
    sc: sc,
    tr: tr,
    locs: locs,
    pv: pv,
    mf: mf,
    openProjects: () => app.setState({ projects: true }),
    projectsOpen: showMani && !!s.projects,
    projects: {
      leaders: [A, B].filter((c) => !c.empty).map((c) => ({ id: c.id, label: c.first })),
      start: S.empty ? 'all' : S.id,
      status: ST,
      close: () => app.setState({ projects: false }),
      openLeader: (leader) => {
        goRace(leader.race, { projects: false, want: { race: leader.race.id, id: leader.id } });
        later(null);
      },
    },
    predOpen: showNav && !!s.pred,
    openPred: () => app.setState({ pred: true }),
    closePred: () => app.setState({ pred: false }),
    predHint: 'On Mtajiri.com \u00b7 ' + room,
    predSub: cur.seatLabel + ' \u00b7 ' + room,
    predFoot: 'Predictions come only from Mtajiri.com. None are created here.',
    actOpen: showNav && !!act,
    act: actV,
    closeAct: () => app.setState({ act: null }),
    actA: A.empty ? null : openAct('cand', 0),
    actB: B.empty ? null : openAct('cand', 1),
    actUps: S.empty ? null : openAct('ups'),
    actCms: S.empty ? null : openAct('cms'),
    draft: s.draft || '',
    onDraft: (e) => app.setState({ draft: e.target.value }),
    post: post,
  };
  return Object.assign(extra, {
    notice: s.notice,
    clearNotice: () => app.setState({ notice: '' }),
    failed: status === 'failed',
    retry: () => app.refresh(),
    themeClass: dark ? 'app dark' : 'app',
    themeLabel: dark ? 'Switch to light view' : 'Switch to dark view',
    toggleTheme: () => app.setState({ dark: !dark }),
    isHome: scr === 'home',
    isCompare: isCompare,
    isDash: isDash,
    isPolls: isPolls,
    isFeed: isFeed,
    showMani: showMani,
    showNav: showNav,
    sheetOpen: showMani && sheet,
    q: s.q,
    onQ: (e) => app.search(e.target.value),
    region: room.replace(/ (County|Constituency|Ward)$/, ''),
    placeLabel: room.replace(/ (County|Constituency|Ward)$/, ''),
    placeAria: 'Location: ' + room + '. Change location',
    openLoc: () => app.setState({ locSheet: true, more: false }),
    closeLoc: () => app.setState({ locSheet: false }),
    locOpen: scr === 'home' && !!s.locSheet,
    allKenya: () => app.setState({ seat: 'pres', focus: null, locSheet: false, q: '', more: false }),
    locHint:
      'Your MP comes from your constituency and your MCA from your ward. This also sets Your Area in Settings.',
    hasSugs: sugs.length > 0,
    sugs: sugs,
    blurb: loading
      ? 'Loading Candidates\u2026'
      : !cur.count
        ? 'No Candidates For ' + room + ' Yet. They Appear Here Once They Are Added With A Source.'
        : cur.poll?.total
          ? 'The Top Candidates In The ' + room + ' Poll. Compare Their Records, Then Rate Their Pledges.'
          : 'Candidates For 2027. Verified Records And Polls Appear Here As They Are Sourced.',
    seats: SEATS.map((st) => {
      const on = st.id === cur.seat;
      return {
        label: st.label,
        on: on,
        bg: on ? '#ffffff' : 'rgba(255,255,255,0.12)',
        fg: on ? '#0c0c0c' : '#ffffff',
        pick: () => app.setState({ seat: st.id, focus: null, q: '', more: false }),
      };
    }),
    openFields: !!open.fields,
    openPoll: !!open.poll,
    rShadow: ring(!!open.fields),
    pShadow: ring(!!open.poll),
    tFields: tog('fields'),
    tPoll: tog('poll'),
    tScore: tog('score'),
    tTrack: tog('track'),
    openScore: !!open.score,
    openTrack: !!open.track,
    rotS: rot('score'),
    rotT: rot('track'),
    rotF: rot('fields'),
    rotP: rot('poll'),
    goRatings: toProfile('fields'),
    goPoll: toProfile('poll'),
    jumpA: jump(0),
    jumpB: jump(1),
    pickA: jump(0),
    pickB: jump(1),
    sa: pill(sight === 0),
    sb: pill(sight === 1),
    hold: () => {
      app._hold = Date.now() + 12000;
    },
    onRail: (e) => {
      if (Date.now() < (app._prog || 0)) return;
      const r = e.currentTarget,
        i = r.scrollLeft > (r.scrollWidth - r.clientWidth) / 2 ? 1 : 0;
      if (i !== sight) {
        app._hold = Date.now() + 12000;
        app.setState({ sight: i });
      }
    },
    validate: S.empty ? null : need(() => app.run(() => api.validate(mine.id, S.id, !valid))),
    sg: {
      name: S.name,
      first: S.first,
      party: S.party,
      pollTag: S.pollTag,
      rating: S.rating,
      color: S.color,
      msText: !S.msKnown ? 'Pending' : S.ms + '/6',
      msLabel: !S.msKnown ? 'Campaign milestones pending' : S.ms + ' of 6 campaign milestones reached',
      segs: segs('var(--line)'),
      segsD: segs('rgba(255,255,255,0.18)'),
      next: !S.msKnown
        ? 'Awaiting verified campaign data'
        : S.msNext
          ? 'Next: ' + S.msNext
          : 'All milestones reached',
      ups: ups,
      noUps: !ups.length,
      noCms: !cms.length,
      room: room,
      upsEmpty: 'No updates yet. They come only from this candidate\u2019s authorised channel.',
      cmsEmpty: S.empty
        ? 'Opens once a candidate is added.'
        : 'No comments yet. Tap + to start this discussion.',
      cms: cms,
      valid: valid,
      valLabel: valid ? 'Validated' : 'Validate Candidate',
      valBg: valid ? 'var(--green-press)' : 'var(--green)',
      valCircle: valid ? '#ffffff' : 'rgba(255,255,255,0.22)',
      valTick: valid ? '#008a39' : '#ffffff',
      valCount: S.val.toLocaleString('en'),
      valRest: (S.val === 1 ? 'citizen has validated ' : 'citizens have validated ') + S.first,
    },
    fields: FIELDS.map((n, i) => ({
      name: n,
      a: val(A.f[i]),
      b: val(B.f[i]),
      aW: wid(A.f[i]),
      bW: wid(B.f[i]),
    })),
    fieldsHint: lead(A.f, B.f) || 'Not yet rated',
    pollHint:
      A.poll === null || B.poll === null
        ? { upcoming: 'Opening soon', open: 'No votes yet' }[cur.poll?.status] || 'Not open yet'
        : A.poll + '% vs ' + B.poll + '%',
    pollRows: cur.cands.map((c, i) => {
      const n = c.empty ? null : share(cur, c);
      return {
        name: c.name,
        pollText: n === null ? '\u2014' : n + '%',
        w: wid(n),
        color: i === pr[0] ? 'var(--bar)' : i === pr[1] ? 'var(--charbar)' : 'var(--muted)',
      };
    }),
    seatLabel: cur.seatLabel,
    noMatch: scr === 'home' && qq.length > 1 && !sugs.length,
    noMatchText: 'No match yet. Try a name, a county, a constituency, a ward or a seat.',
    a: A,
    b: B,
    pair: pairM,
    hasMore: extras.length > 0,
    moreCount: extras.length,
    toggleMore: cmp.open,
    go: () =>
      app.setState({
        from: null,
        screen: 'compare',
        seat: cur.seat,
        q: '',
        more: false,
        sight: 0,
        nav: 'polls',
      }),
    back: () => {
      const to = s.from;
      if (!to) {
        app.setState({ screen: 'home', sheet: false, set: false });
        return;
      }
      app.setState({ screen: to, from: null, sheet: false, set: false, act: null, pred: false });
      const y = app._backY || 0;
      setTimeout(() => {
        const sc = document.querySelector('[data-scroll]');
        if (sc) sc.scrollTop = y;
      }, 70);
    },
    backHas: !!s.from,
    backText: s.from === 'feed' ? 'Feed' : 'Polls',
    backLabel: s.from === 'feed' ? 'Back to Feed' : s.from === 'polls' ? 'Back to My Polls' : 'Back',
    backPad: s.from ? '0 16px 0 12px' : '0',
    backBg: s.from ? 'rgba(12,12,12,0.45)' : 'rgba(255,255,255,0.1)',
    navL: [
      navItem('home', 'Home', 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z', () =>
        app.setState({
          from: null,
          screen: 'home',
          nav: 'home',
          sheet: false,
          set: false,
          act: null,
          pred: false,
        }),
      ),
      navItem('feed', 'Feed', 'M5 6h14M5 12h14M5 18h9', () => {
        app._hold = Date.now() + 12000;
        app.setState({ from: null, screen: 'feed', nav: 'feed', sheet: false, set: false });
        later(null);
      }),
    ],
    navR: [
      navItem('polls', 'Polls', 'M6 20v-7M12 20V5M18 20v-10', () => {
        app.setState({ from: null, screen: 'polls', nav: 'polls', sheet: false, set: false });
        later(null);
      }),
      navItem('settings', 'Settings', 'M5 7h9M18 7h1M5 17h1M10 17h9M16 5v4M8 15v4', () =>
        app.setState({ set: true }),
      ),
    ],
    navSearch: () => {
      app.setState({ screen: 'home', sheet: false, set: false });
      setTimeout(() => {
        const f = document.querySelector('input[aria-label^="Search"]');
        if (f) f.focus();
      }, 80);
    },
    setOpen: showNav && !!s.set,
    closeSet: () => app.setState({ set: false }),
    sets: [
      {
        label: 'Dark View',
        sub: 'Switch the whole app to a dark background.',
        on: dark,
        flip: () => app.setState({ dark: !dark }),
      },
      {
        label: 'Auto-Switch Candidates',
        sub: 'Move between the two candidates every 7 seconds.',
        on: s.auto !== false,
        flip: () => app.setState({ auto: s.auto === false }),
      },
    ].map((o) =>
      Object.assign(o, {
        bg: o.on ? 'var(--green)' : 'var(--surface2)',
        just: o.on ? 'flex-end' : 'flex-start',
      }),
    ),
    openSheet: () => app.setState({ sheet: true }),
    closeSheet: () => app.setState({ sheet: false }),
  });
}
