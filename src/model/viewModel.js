import PLACES from '../data/places.json';
import { buildSampleRaces } from '../data/sampleRaces.js';
import { candidateView } from './candidateView.js';

const RACES_DATA = buildSampleRaces();

export function buildView(app) {
  const s = app.state;
  const d = RACES_DATA;
  const dark = s.dark === null || s.dark === undefined ? !!app.props.dark : s.dark;
  const LOC0 = PLACES,
    my = s.loc;
  const hs0 = (t) => {
    let x = 11;
    for (let i = 0; i < t.length; i++) x = (Math.imul(x, 33) + t.charCodeAt(i)) >>> 0;
    return x;
  };
  const anchor = (c) => {
    const cs = LOC0[c] || {},
      c0 = c === 'Nairobi' ? 'Westlands' : Object.keys(cs)[0];
    return [c0, c === 'Nairobi' ? 'Kitisuru' : (cs[c0] || [''])[0]];
  };
  const lz = app._lz || (app._lz = {});
  const localRace = (r) => {
    if (r.national || r.region !== my.county || (r.seat !== 'mp' && r.seat !== 'mca')) return r;
    const an = anchor(my.county);
    if (my.cons === an[0] && (r.seat === 'mp' || my.ward === an[1])) return r;
    const key = r.seat + '|' + my.county + '|' + my.cons + (r.seat === 'mca' ? '|' + my.ward : '');
    if (!lz[key]) {
      const h = hs0(key);
      lz[key] = d.make(400 + (h % 6000), 5 + (h % 89), my.county, { id: r.seat, label: r.seatLabel }, key);
    }
    return lz[key];
  };
  const RACES = d.races.map(localRace);
  const byFilter = RACES.find((r) => r.seat === s.seat && (r.national || r.region === s.region)) || RACES[0];
  const q = (s.q || '').trim().toLowerCase();
  let cur = byFilter,
    noMatch = false;
  if (q) {
    const hits = RACES.filter(
      (r) =>
        r.region.toLowerCase().includes(q) ||
        r.seatLabel.toLowerCase().includes(q) ||
        r.cands.some((c) => c.name.toLowerCase().includes(q)),
    );
    const hit =
      hits.find((r) => r.region === s.region && r.seat === s.seat) ||
      hits.find((r) => r.seat === s.seat) ||
      hits.find((r) => r.region === s.region) ||
      hits[0];
    if (hit) cur = hit;
    else noMatch = true;
  }
  const picks = s.pick || {},
    pr0 = picks[cur.id],
    pr = pr0 && pr0[1] < cur.cands.length ? pr0 : [0, 1];
  const A = candidateView(app, cur, pr[0], d.F, 0),
    B = candidateView(app, cur, pr[1], d.F, 1);
  const real = !!cur.national,
    homeRegion = real ? s.region : cur.region;
  const leadsA = A.f.filter((v, i) => v > B.f[i]).length,
    leadsB = B.f.filter((v, i) => v > A.f[i]).length;
  A.leadText = 'Leads ' + leadsA + ' of 5 fields';
  B.leadText = 'Leads ' + leadsB + ' of 5 fields';
  const open = s.open || {},
    tog = (k) => () => app.setState({ open: Object.assign({}, open, { [k]: !open[k] }) });
  const sight = s.sight ? 1 : 0,
    S = sight ? B : A,
    vKey = cur.id + '-' + pr[sight],
    valid = !!(s.valid || {})[vKey];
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
    sheetOpen: !!sheet || !!s.act || !!s.pred || !!s.acct || !!s.evOpen || !!s.cmpOpen,
    sight: sight,
    setOpen: !!s.set,
    auto: s.auto !== false,
  };
  const later = (sel) => setTimeout(() => app.scrollTo(sel), 70);
  const need = (fn) => () => {
    if (s.user) return fn();
    app.setState({ acct: 'details', gate: true, aErr: '' });
  };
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
  const extras = cur.cands.filter((c, i) => pr.indexOf(i) < 0).map((c) => ({ name: c.name, poll: c.poll }));
  const redFg = dark ? '#ff8a80' : 'var(--red)';
  const LOC = PLACES;
  const WHOLE = { 'All constituencies': ['All wards'] },
    locOf = (c) => LOC[c] || WHOLE,
    AZ = d.regions.slice().sort((x, y) => x.localeCompare(y));
  const loc = s.loc,
    counties = AZ,
    whole = loc.cons === 'All constituencies';
  const areaShort = whole ? loc.county + ' County' : loc.ward + ', ' + loc.cons,
    areaLine = whole ? loc.county + ' County' : loc.ward + ' \u00b7 ' + loc.cons + ' \u00b7 ' + loc.county;
  const juris = (r) =>
    r.national
      ? 'Kenya'
      : r.region !== loc.county || whole
        ? r.region + ' County'
        : r.seat === 'mp'
          ? loc.cons + ' Constituency'
          : r.seat === 'mca'
            ? loc.ward + ' Ward'
            : r.region + ' County';
  const room = juris(cur);
  const setLoc = (next) =>
    app.setState({
      loc: next,
      follow: s.follow,
      region: next.county,
      seat: s.locSheet && s.seat === 'pres' ? 'mp' : s.seat,
      q: '',
      more: false,
    });
  const locs = [
    {
      label: 'County',
      value: loc.county,
      opts: counties,
      pick: (e) => {
        const c = e.target.value,
          cons = Object.keys(locOf(c))[0];
        setLoc({ county: c, cons: cons, ward: locOf(c)[cons][0] });
      },
    },
    {
      label: 'Constituency',
      value: loc.cons,
      opts: Object.keys(locOf(loc.county)),
      pick: (e) =>
        setLoc({ county: loc.county, cons: e.target.value, ward: locOf(loc.county)[e.target.value][0] }),
    },
    {
      label: 'Ward',
      value: loc.ward,
      opts: locOf(loc.county)[loc.cons],
      pick: (e) => setLoc({ county: loc.county, cons: loc.cons, ward: e.target.value }),
    },
  ].map((o) => Object.assign(o, { opts: o.opts.map((n) => ({ name: n })) }));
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
  const scLead = real ? 0 : A.sc.filter((x, i) => x > B.sc[i]).length;
  const sc = {
    scope: OFF[1] + ' office',
    note: real ? 'Awaiting records' : 'Sample data',
    hint: real
      ? 'Five indicators \u00b7 awaiting verified records'
      : A.first +
        ' leads ' +
        scLead +
        ' of 5 \u00b7 ' +
        B.first +
        ' leads ' +
        (5 - scLead - A.sc.filter((x, i) => x === B.sc[i]).length),
    foot: 'Each indicator is worked out on its own from verified records. Tap one to see how.',
    rows: SCD.map((x, i) => ({
      name: x[0],
      how: x[1],
      open: s.why === i,
      rot: s.why === i ? 'rotate(180deg)' : 'rotate(0deg)',
      tog: () => app.setState({ why: s.why === i ? -1 : i }),
      vals: real ? '\u2014' : A.sc[i] + ' \u00b7 ' + B.sc[i],
      aW: real ? '0%' : A.sc[i] + '%',
      bW: real ? '0%' : B.sc[i] + '%',
      label: real
        ? x[0] + ': no verified records yet'
        : x[0] + ': ' + A.first + ' ' + A.sc[i] + ', ' + B.first + ' ' + B.sc[i],
    })),
  };
  const ST = [
    ['Completed', 'var(--greentint)', 'var(--pos-text)'],
    ['Ongoing', 'var(--surface2)', 'var(--text)'],
    ['Stalled', 'rgba(187,0,0,0.12)', redFg],
    ['Promised', 'var(--surface2)', 'var(--muted)'],
  ];
  const VER = [
    ['Verified', 'var(--pos-text)'],
    ['Not independently verified', 'var(--muted)'],
    ['Citizen-submitted, under review', 'var(--text)'],
  ];
  const flags = s.flag || {},
    evs = s.ev || {};
  const subsAll = s.subs || {},
    subs = subsAll[vKey] || [];
  const KIND = { photo: 'Photo', doc: 'Document', link: 'Link' };
  const eDay = (t) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
    return m
      ? Number(m[3]) +
          ' ' +
          ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][
            Number(m[2]) - 1
          ] +
          ' ' +
          m[1]
      : t;
  };
  const subRows = subs.map((x, i) => ({
    text: x.title,
    status: 'Under review',
    stBg: '#f5c400',
    stFg: '#0c0c0c',
    meta: 'Your submission' + (x.date ? ' \u00b7 ' + eDay(x.date) : ''),
    ver: 'Citizen-submitted, under review',
    verFg: 'var(--text)',
    src: KIND[x.kind] + ': ' + (x.kind === 'link' ? x.link : x.file) + ' \u00b7 \u201c' + x.note + '\u201d',
    flagged: false,
    flagLabel: 'Withdraw',
    flag: () =>
      app.setState({ subs: Object.assign({}, subsAll, { [vKey]: subs.filter((y, j) => j !== i) }) }),
  }));
  const recRows = S.pr.map((p, i) => {
    const id = vKey + '-' + i,
      on = !!flags[id];
    return {
      text: p.text,
      status: ST[p.st][0],
      stBg: ST[p.st][1],
      stFg: ST[p.st][2],
      meta: p.cat + ' \u00b7 ' + p.year,
      ver: VER[p.ver][0],
      verFg: VER[p.ver][1],
      src: 'Source: ' + p.src,
      flagged: on,
      flagLabel: on ? 'Flagged' : 'Flag',
      flag: need(() => app.setState({ flag: Object.assign({}, flags, { [id]: !on }) })),
    };
  });
  const tr = {
    count:
      (S.pr.length ? S.pr.length + ' records' : 'No records') +
      (subs.length ? ' \u00b7 ' + subs.length + ' in review' : ''),
    sub: S.first + ' \u00b7 ' + room + (real ? '' : ' \u00b7 sample data'),
    empty: !S.pr.length && !subs.length,
    sent: subs.length > 0,
    submitLabel: subs.length ? 'Submit More Evidence' : 'Submit Evidence',
    rows: subRows.concat(recRows),
    submit: need(() =>
      app.setState({
        evOpen: true,
        eRec: S.pr.length ? null : 'new',
        eTitle: '',
        eKind: 'photo',
        eFile: '',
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
    recs: S.pr.map((x, i) => eOpt(i, x.text)).concat([eOpt('new', 'A new record')]),
    isNew: eRec === 'new',
    title: s.eTitle || '',
    onTitle: eSet('eTitle'),
    kinds: ['photo', 'doc', 'link'].map((k) => ({
      label: KIND[k],
      on: k === eKind,
      bg: k === eKind ? 'var(--pill-bg)' : 'rgba(0,0,0,0)',
      fg: k === eKind ? 'var(--pill-fg)' : 'var(--text)',
      pick: () => app.setState({ eKind: k, eFile: '', eErr: '' }),
    })),
    isFile: eKind !== 'link',
    isLink: eKind === 'link',
    accept: eKind === 'photo' ? 'image/*' : '.pdf,.doc,.docx,image/*',
    fileAria: eKind === 'photo' ? 'Attach a photo' : 'Attach a document',
    fileLabel: s.eFile ? s.eFile : eKind === 'photo' ? 'Attach A Photo' : 'Attach A Document',
    fileRing: s.eFile ? 'var(--green)' : 'var(--line)',
    onFile: (e) => {
      const f = e.target.files && e.target.files[0];
      app.setState({ eFile: f ? f.name : '', eErr: '' });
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
    close: () => app.setState({ evOpen: false, eErr: '' }),
    go: () => {
      const title =
          eRec === 'new'
            ? (s.eTitle || '').trim()
            : eRec === null || eRec === undefined
              ? ''
              : S.pr[eRec].text,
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
      app.setState({
        subs: Object.assign({}, subsAll, {
          [vKey]: [
            { title: title, kind: eKind, file: s.eFile, link: link, note: note, date: s.eDate || '' },
          ].concat(subs),
        }),
        evOpen: false,
        eErr: '',
        open: Object.assign({}, open, { track: true }),
      });
      later('[data-track]');
    },
  };
  const ups = real
    ? []
    : [
        { text: S.ev.text, meta: 'Upcoming \u00b7 ' + S.ev.when, src: 'Official channel \u00b7 sample' },
      ].concat(
        S.up.slice(0, 2).map((u, i) => ({
          text: u.text,
          meta: ['Report', 'Announcement'][i] + ' \u00b7 ' + u.time,
          src: 'Official channel \u00b7 sample',
        })),
      );
  const mine = ((s.posts || {})[vKey] || []).map((t) => ({
    text: t,
    meta: 'You \u00b7 now \u00b7 Mtaji',
    ini: 'Y',
  }));
  const cms = mine.concat(
    S.cm.slice(0, mine.length ? 2 : 3).map((c, i) => ({
      text: c.text,
      meta: c.meta + ' \u00b7 ' + (i % 2 ? 'Mtaji' : 'WhatsApp'),
      ini: c.meta.charAt(0),
    })),
  );
  const preds = real
    ? []
    : [
        {
          title: 'Who wins the ' + cur.seatLabel + ' seat?',
          subject: A.name + ' vs ' + B.name,
          where: room,
          desc: 'Settles on the official declaration of results for this seat.',
          status: 'Open',
          stBg: 'var(--greentint)',
          stFg: 'var(--pos-text)',
          part: 'Participation is shown on Mtajiri \u00b7 sample card',
        },
        {
          title: 'Will ' + S.name + ' finish above 40%?',
          subject: S.name,
          where: room,
          desc: 'Settles on the final certified vote share.',
          status: 'Closing soon',
          stBg: 'var(--surface2)',
          stFg: 'var(--text)',
          part: 'Participation is shown on Mtajiri \u00b7 sample card',
        },
      ];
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
    if (!t) {
      focusC();
      return;
    }
    if (!s.user) {
      app.setState({ acct: 'details', gate: true, aErr: '' });
      return;
    }
    const all = s.posts || {};
    app.setState({
      posts: Object.assign({}, all, { [vKey]: [t].concat(all[vKey] || []) }),
      draft: '',
      from: origin(),
      act: null,
      screen: 'compare',
      nav: 'feed',
      sheet: false,
      set: false,
    });
    later('[data-feed]');
  };
  const prefs = s.mpref || {},
    pick = prefs[cur.id];
  const share = (i) => {
    const n = [cur.pf[0] + (pick === 0 ? 1 : 0), cur.pf[1] + (pick === 1 ? 1 : 0)];
    return (n[i] * 100) / (n[0] + n[1] || 1);
  };
  const catsAll = real
    ? []
    : ['All'].concat(
        A.pledges
          .concat(B.pledges)
          .map((x) => x.cat)
          .filter((c, i, xs) => xs.indexOf(c) === i),
      );
  const mcat = catsAll.indexOf(s.mcat) >= 0 ? s.mcat : 'All';
  const pairM = [A, B].map((c, i) => {
    const shown = mcat === 'All' ? c.pledges : c.pledges.filter((x) => x.cat === mcat);
    return Object.assign({}, c, {
      mIndex: real ? '\u2014' : Math.round(0.7 * c.mValue + 0.3 * share(i)),
      pledges: shown,
      noPledges: !shown.length,
    });
  });
  const mf = {
    show: !real,
    ask: 'Which manifesto fits ' + room + ' best?',
    how: 'Strength index = 70% pledge backing + 30% manifesto preference. One choice each per citizen. It measures support, not delivery.',
    opts: [A, B].map((c, i) => ({
      label: c.first,
      on: pick === i,
      bg: pick === i ? (i ? 'var(--char)' : 'var(--green)') : 'rgba(0,0,0,0)',
      fg: pick === i ? '#ffffff' : 'var(--text)',
      pick: need(() =>
        app.setState({ mpref: Object.assign({}, prefs, { [cur.id]: pick === i ? undefined : i }) }),
      ),
    })),
    cats: catsAll.map((c) => ({
      label: c,
      on: c === mcat,
      bg: c === mcat ? 'var(--pill-bg)' : 'rgba(0,0,0,0)',
      fg: c === mcat ? 'var(--pill-fg)' : 'var(--text)',
      pick: () => app.setState({ mcat: c }),
    })),
  };
  const homeMp = (RACES.find((r) => r.seat === 'mp' && r.region === loc.county) || {}).id;
  const follow = s.follow || { pres: true, [homeMp]: true },
    pvote = s.pvote || {},
    regs = s.reg || {};
  const pcard = (r) => {
    const isReal = !!r.national,
      v = pvote[r.id],
      fo = !!follow[r.id],
      rg = !!regs[r.id],
      top = r.cands.slice(0, 2),
      nm = (c) => c.short || c.name.split(' ')[0];
    const btn = (on) => (on ? ['var(--pill-bg)', 'var(--pill-fg)'] : ['rgba(0,0,0,0)', 'var(--text)']);
    return {
      title: r.seatLabel + ' Poll',
      where: juris(r),
      status: r.closed ? 'Closed' : 'Active',
      stBg: r.closed ? 'var(--surface2)' : 'var(--greentint)',
      stFg: r.closed ? 'var(--muted)' : 'var(--pos-text)',
      rows: top.map((c, i) => ({
        name: c.name,
        pct: isReal ? '\u2014' : c.poll + '%',
        w: isReal ? '0%' : Math.min(100, c.poll * 2) + '%',
        color: i ? 'var(--charbar)' : 'var(--bar)',
        mv: isReal || !r.mv[i] ? '' : (r.mv[i] > 0 ? '\u25B2 ' : '\u25BC ') + Math.abs(r.mv[i]),
        mvFg: r.mv[i] > 0 ? 'var(--pos-text)' : redFg,
      })),
      stats: isReal
        ? 'Standings not yet sourced'
        : r.n.toLocaleString('en') + ' responses \u00b7 ' + r.upd + ' \u00b7 sample',
      voting: !r.closed && v === undefined,
      voted: v !== undefined,
      mine: v !== undefined ? 'Your vote: ' + nm(top[v]) + '. One vote per poll.' : '',
      opts: top.map((c, i) => ({
        label: 'Vote ' + nm(c),
        pick: need(() => app.setState({ pvote: Object.assign({}, pvote, { [r.id]: i }) })),
      })),
      following: fo,
      fLabel: fo ? 'Following' : 'Follow',
      fBg: btn(fo)[0],
      fFg: btn(fo)[1],
      follow: () => app.setState({ follow: Object.assign({}, follow, { [r.id]: !fo }) }),
      registered: rg,
      rLabel: rg ? 'Registered' : 'Register',
      rBg: btn(rg)[0],
      rFg: btn(rg)[1],
      register: () => app.setState({ reg: Object.assign({}, regs, { [r.id]: !rg }) }),
      openLabel: 'Open ' + r.seatLabel + ' poll, ' + juris(r),
      open: () => {
        app.setState({
          from: origin(),
          screen: 'compare',
          seat: r.seat,
          region: r.national ? s.region : r.region,
          q: '',
          sight: 0,
          open: { fields: false, poll: true },
        });
        later('[data-poll]');
      },
    };
  };
  const mine2 = (r) => follow[r.id] || pvote[r.id] !== undefined || regs[r.id];
  const LISTS = {
    following: RACES.filter((r) => follow[r.id]),
    voted: RACES.filter((r) => pvote[r.id] !== undefined),
    registered: RACES.filter((r) => regs[r.id]),
    completed: RACES.filter((r) => r.closed && mine2(r)),
    updates: RACES.filter((r) => follow[r.id] && !r.closed && !r.national && (r.mv[0] || r.mv[1])),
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
    [
      'updates',
      'Updates',
      'No changes since your last visit.',
      'Followed polls show here when standings move.',
    ],
  ];
  const ptab = LISTS[s.ptab] ? s.ptab : 'following',
    tabDef = TABS.find((t) => t[0] === ptab),
    list = LISTS[ptab];
  const moreP =
    ptab === 'following' ? RACES.filter((r) => (r.national || r.region === loc.county) && !follow[r.id]) : [];
  const pv = {
    area: areaLine,
    empty: !list.length,
    emptyTitle: tabDef[2],
    emptySub: tabDef[3],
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
  const tick = s.tick || 0,
    likes = s.likes || {},
    saves = s.saves || {},
    shared = s.shared || {};
  const hsh = (t) => {
    let x = 7;
    for (let i = 0; i < t.length; i++) x = (Math.imul(x, 31) + t.charCodeAt(i)) >>> 0;
    x ^= x >>> 15;
    x = Math.imul(x, 739982445) >>> 0;
    x ^= x >>> 12;
    x = Math.imul(x, 695872825) >>> 0;
    x ^= x >>> 15;
    return x >>> 0;
  };
  const nm1 = (c) => c.short || c.name.split(' ')[0];
  const num = (n) => (n > 0 ? String(n) : '');
  const goProfile = (r, j) => () => {
    app.setState({
      pick: Object.assign({}, picks, { [r.id]: null }),
      from: origin(),
      screen: 'compare',
      seat: r.seat,
      region: r.national ? s.region : r.region,
      q: '',
      sight: j,
      sheet: false,
      set: false,
    });
    later(null);
  };
  const goTalk = (r, j) => () =>
    app.setState({
      pick: Object.assign({}, picks, { [r.id]: null }),
      seat: r.seat,
      region: r.national ? s.region : r.region,
      q: '',
      sight: j,
      act: 'cms',
      comm: false,
    });
  const fbar = (id, text, onComment, plain) => {
    const lk = !!likes[id],
      sv = !!saves[id],
      sh = !!shared[id],
      h = hsh(id);
    return {
      cN: num(plain ? 0 : 3 + (h % 40)),
      sN: num((plain ? 0 : 1 + ((h >>> 3) % 25)) + (sh ? 1 : 0)),
      lN: num((plain ? 0 : 12 + ((h >>> 5) % 240)) + (lk ? 1 : 0)),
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
      like: () => app.setState({ likes: Object.assign({}, likes, { [id]: !lk }) }),
      save: () => app.setState({ saves: Object.assign({}, saves, { [id]: !sv }) }),
      share: () => {
        app.setState({ shared: Object.assign({}, shared, { [id]: true }) });
        try {
          if (typeof navigator !== 'undefined' && navigator.share)
            navigator.share({ title: 'Mtaji Connect', text: text }).catch(() => {});
        } catch (e) {}
      },
    };
  };
  const openPoll = (r) => () => {
    app.setState({
      from: origin(),
      screen: 'compare',
      seat: r.seat,
      region: r.national ? s.region : r.region,
      q: '',
      sight: 0,
      open: { fields: false, poll: true },
    });
    later('[data-poll]');
  };
  const frow = (r, i, stat) => {
    const isReal = !!r.national,
      top = r.cands.slice(0, 2),
      fo = !!follow[r.id];
    return Object.assign(fbar('poll-' + r.id, r.seatLabel + ' poll, ' + juris(r), goTalk(r, 0), isReal), {
      rank: String(i + 1),
      title: r.seatLabel + ' Poll',
      where: juris(r),
      stat: stat,
      line: isReal
        ? nm1(top[0]) + ' \u2014 \u00b7 ' + nm1(top[1]) + ' \u2014'
        : nm1(top[0]) + ' ' + top[0].poll + '% \u00b7 ' + nm1(top[1]) + ' ' + top[1].poll + '%',
      w: isReal ? '0%' : Math.round((top[0].poll * 100) / (top[0].poll + top[1].poll)) + '%',
      barBg: isReal ? 'var(--surface2)' : 'var(--charbar)',
      openLabel: 'Open ' + r.seatLabel + ' poll, ' + juris(r),
      open: openPoll(r),
      saved: fo,
      saveFg: fo ? 'var(--text)' : 'var(--muted)',
      saveFill: fo ? 'currentColor' : 'none',
      saveLabel: fo ? 'Following this poll' : 'Follow this poll',
      save: () => app.setState({ follow: Object.assign({}, follow, { [r.id]: !fo }) }),
    });
  };
  const heat = (r) => Math.round(r.n / 40) + (hsh(tick + ':' + r.id) % 160);
  const fpoll = s.fpoll === 'recent' ? 'recent' : 'trending',
    AGE = { 'Updated 2h ago': 0, 'Updated 6h ago': 1, 'Updated yesterday': 2 };
  const fpolls =
    fpoll === 'trending'
      ? RACES.filter((r) => !r.national && !r.closed)
          .map((r) => [heat(r), r])
          .sort((x, y) => y[0] - x[0])
          .slice(0, 3)
          .map((x, i) => frow(x[1], i, '+' + x[0] + ' responses this hour \u00b7 sample'))
      : RACES.filter((r) => r.national || r.region === loc.county)
          .sort((x, y) => (x.national ? -1 : AGE[x.upd]) - (y.national ? -1 : AGE[y.upd]))
          .slice(0, 4)
          .map((r, i) =>
            frow(
              r,
              i,
              r.national
                ? 'Standings not yet sourced'
                : r.upd + ' \u00b7 ' + r.n.toLocaleString('en') + ' responses \u00b7 sample',
            ),
          );
  const pool = [];
  let ci = 0;
  RACES.filter((r) => !r.national && r.region === loc.county).forEach((r) =>
    r.cands.slice(0, 2).forEach((c, j) => {
      const key = r.id + '-' + j,
        where = juris(r),
        base = { open: goProfile(r, j), ctx: c.name + ' \u00b7 ' + r.seatLabel + ' \u00b7 ' + where };
      let step = 0;
      const at = ci++;
      const mk = (id, o, first) =>
        pool.push(
          Object.assign(fbar(id, o.text, goTalk(r, j)), base, o, { id: id, rank: first ? -1 : at + step++ }),
        );
      const upd = (u, tag, when) => ({
        type: 'u',
        who: c.name,
        ini: c.name.charAt(0),
        avBg: j ? 'var(--char)' : 'var(--green)',
        avFg: '#ffffff',
        tag: tag,
        meta: 'Official channel \u00b7 ' + when + ' \u00b7 sample',
        text: u.text,
        more: u.x,
      });
      const cmt = (m, i) => {
        const w = m.meta.split(' \u00b7 ');
        return {
          type: 'c',
          who: w[0],
          ini: w[0].charAt(0),
          avBg: 'var(--surface2)',
          avFg: 'var(--text)',
          tag: 'Comment',
          meta: 'via ' + (i % 2 ? 'Mtaji Connect' : 'WhatsApp') + ' \u00b7 ' + w[1] + ' ago \u00b7 sample',
          text: m.text,
          more: 'In the ' + where + ' discussion.',
        };
      };
      ((s.posts || {})[key] || []).forEach((t, i, xs) =>
        mk(
          key + '-m' + (xs.length - i),
          {
            type: 'c',
            who: 'You',
            ini: 'Y',
            avBg: 'var(--surface2)',
            avFg: 'var(--text)',
            tag: 'Comment',
            meta: 'via Mtaji Connect \u00b7 now',
            text: t,
            more: 'In the ' + where + ' discussion.',
          },
          true,
        ),
      );
      mk(key + '-u0', upd(c.up[0], 'Report', c.up[0].time));
      mk(key + '-c0', cmt(c.cm[0], 0));
      mk(key + '-e', upd(c.ev, 'Upcoming', c.ev.when));
      mk(key + '-u1', upd(c.up[1], 'Announcement', c.up[1].time));
      mk(key + '-c1', cmt(c.cm[1], 1));
    }),
  );
  pool.sort((x, y) => x.rank - y.rank);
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
  ).slice(0, 8);
  const onOff = (on) => ({
    on: on,
    bg: on ? 'var(--pill-bg)' : 'var(--surface)',
    fg: on ? 'var(--pill-fg)' : 'var(--text)',
  });
  const fv = {
    polls: fpolls,
    posts: fposts,
    empty: !fposts.length,
    emptyTitle: ftDef[2],
    emptySub: ftDef[3],
    live:
      fpoll === 'trending'
        ? 'Ranked by activity. Refreshes on its own every few seconds.'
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
  const user = s.user,
    step = s.acct,
    digits = (t) => (t || '').replace(/\D/g, '');
  const openAcct = (to) => () =>
    app.setState({ acct: to, gate: false, aErr: '', aPin: '', aId: '', aAgree: false });
  const fail = (msg) => app.setState({ aErr: msg });
  const me = {
    signedIn: !!user,
    signedOut: !user,
    name: user ? user.name : 'Guest',
    ini: user ? user.name.charAt(0).toUpperCase() : '',
    status: user ? 'Verified ID holder' : 'Not verified',
    stBg: user ? 'var(--greentint)' : 'var(--surface2)',
    stFg: user ? 'var(--pos-text)' : 'var(--muted)',
    avBg: user ? 'var(--green)' : 'var(--surface2)',
    avFg: user ? '#ffffff' : 'var(--muted)',
    note: user
      ? 'You can vote, comment and validate in ' +
        (whole ? loc.county + ' County' : loc.cons + ', ' + loc.county) +
        '.'
      : 'Log in or sign up with your national ID to vote, comment and validate.',
    login: openAcct('login'),
    signup: openAcct('details'),
    logout: () => app.setState({ user: null }),
  };
  const AC = {
    login: [
      'Account',
      'Log In',
      'Welcome back. Use the phone number on your account.',
      'Log In',
      'New Here? Sign Up',
      'details',
    ],
    details: [
      'Step 1 of 2',
      'Create Your Account',
      'Use your name exactly as it appears on your national ID.',
      'Continue',
      'Have An Account? Log In',
      'login',
    ],
    verify: [
      'Step 2 of 2',
      'Verify Your ID',
      'One account per national ID, so every vote and comment comes from a real citizen.',
      'Verify My ID',
      'Back',
      'details',
    ],
    done: [
      'Account ready',
      'You Are Verified',
      'You can now vote, comment and validate candidates.',
      'Done',
      '',
      null,
    ],
  }[step] || ['', '', '', '', '', null];
  const stepNo = step === 'details' ? 0 : step === 'verify' ? 1 : 2;
  const acGo = () => {
    if (step === 'login') {
      if (digits(s.aPhone).length < 9) return fail('Enter a valid phone number.');
      if (digits(s.aPin).length < 4) return fail('Enter your 4-digit PIN.');
      return app.setState({
        user: { name: s.known || 'Citizen' },
        acct: null,
        gate: false,
        aPin: '',
        aErr: '',
      });
    }
    if (step === 'details') {
      if ((s.aName || '').trim().length < 3) return fail('Enter your full name as it appears on your ID.');
      if (digits(s.aPhone).length < 9) return fail('Enter a valid phone number.');
      if (digits(s.aPin).length < 4) return fail('Create a 4-digit PIN.');
      return app.setState({ acct: 'verify', aErr: '' });
    }
    if (step === 'verify') {
      if (!/^\d{6,9}$/.test((s.aId || '').trim())) return fail('Enter the number on your national ID.');
      if (!s.aAgree) return fail('Tick the box to allow the ID check.');
      const name = s.aName.trim();
      return app.setState({
        user: { name: name },
        known: name,
        acct: 'done',
        aId: '',
        aPin: '',
        aAgree: false,
        aErr: '',
      });
    }
    app.setState({ acct: null, gate: false, aErr: '' });
  };
  const set1 = (k) => (e) => app.setState({ [k]: e.target.value, aErr: '' });
  const ac = {
    kicker: AC[0],
    title: AC[1],
    sub: AC[2],
    cta: AC[3],
    altLabel: AC[4],
    hasAlt: !!AC[5],
    alt: () => app.setState({ acct: AC[5], aErr: '' }),
    go: acGo,
    close: () => app.setState({ acct: null, gate: false, aErr: '', aPin: '', aId: '', aAgree: false }),
    gate: !!s.gate && step !== 'done' && step !== 'login',
    isLogin: step === 'login',
    isDetails: step === 'details',
    isVerify: step === 'verify',
    isDone: step === 'done',
    steps: step === 'details' || step === 'verify' || step === 'done',
    stepLabel: 'Step ' + (stepNo + 1) + ' of 3',
    segs: ['Your details', 'ID check', 'Verified'].map((l, i) => ({
      label: l,
      bg: i <= stepNo ? 'var(--green)' : 'var(--line)',
      fg: i <= stepNo ? 'var(--text)' : 'var(--muted)',
    })),
    name: s.aName || '',
    phone: s.aPhone || '',
    pin: s.aPin || '',
    id: s.aId || '',
    onName: set1('aName'),
    onPhone: set1('aPhone'),
    onPin: set1('aPin'),
    onId: set1('aId'),
    agree: !!s.aAgree,
    onAgree: () => app.setState({ aAgree: !s.aAgree, aErr: '' }),
    boxBg: s.aAgree ? 'var(--green)' : 'rgba(0,0,0,0)',
    boxRing: s.aAgree ? 'var(--green)' : 'var(--muted)',
    hasErr: !!s.aErr,
    err: s.aErr || '',
    errFg: redFg,
    doneName: user ? user.name : '',
    foot:
      step === 'done'
        ? 'Prototype: no real ID check was made.'
        : 'Prototype: nothing you type here is stored or sent.',
  };
  const qq = (s.q || '').trim().toLowerCase();
  if (!app._places) {
    const cA = [],
      kA = [],
      wA = [];
    Object.keys(LOC).forEach((c) => {
      cA.push({ l: c.toLowerCase(), name: c, sub: 'County', county: c });
      Object.keys(LOC[c]).forEach((k) => {
        kA.push({ l: k.toLowerCase(), name: k, sub: 'Constituency \u00b7 ' + c, county: c, cons: k });
        LOC[c][k].forEach((w) =>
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
                ward: x.ward || (x.cons ? LOC[x.county][cons][0] : an[1]),
              },
              region: x.county,
              seat: x.ward ? 'mca' : x.cons ? 'mp' : 'gov',
              q: '',
              more: false,
              follow: s.follow,
            });
          },
        }));
  const nC = cur.cands.length,
    sel = (s.cmpSel || []).filter((i) => i < nC),
    ready = sel.length === 2,
    ord = sel.slice().sort((x, y) => x - y);
  const short = (c) => c.short || c.name.split(' ')[0];
  const cmp = {
    show: nC > 2,
    many: nC > 2,
    line: 'Comparing #' + (pr[0] + 1) + ' and #' + (pr[1] + 1) + ' of ' + nC,
    sub: cur.seatLabel + ' \u00b7 ' + room + ' \u00b7 ' + nC + ' candidates',
    hint:
      nC > 2
        ? 'Pick any two. Ranked by current poll standing' + (real ? '.' : ' (sample).')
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
    rows: cur.cands.map((c, i) => {
      const on = sel.indexOf(i) >= 0,
        firstPick = on && i === ord[0];
      return {
        rank: String(i + 1),
        name: c.name,
        party: c.party,
        poll: real ? '\u2014' : c.poll + '%',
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
    preds: preds,
    predEmpty: !preds.length,
    predOpen: showNav && !!s.pred,
    openPred: () => app.setState({ pred: true }),
    closePred: () => app.setState({ pred: false }),
    predHint: 'On Mtajiri.com \u00b7 ' + room,
    predSub: cur.seatLabel + ' \u00b7 ' + room,
    predFoot: real
      ? 'Predictions come only from Mtajiri.com. None are created here.'
      : 'Sample cards to show the layout. Live cards come only from Mtajiri.com.',
    actOpen: showNav && !!act,
    act: actV,
    closeAct: () => app.setState({ act: null }),
    actA: openAct('cand', 0),
    actB: openAct('cand', 1),
    actUps: openAct('ups'),
    actCms: openAct('cms'),
    draft: s.draft || '',
    onDraft: (e) => app.setState({ draft: e.target.value }),
    post: post,
  };
  return Object.assign(extra, {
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
    onQ: (e) => app.setState({ q: e.target.value, more: false }),
    region: real ? 'Kenya' : juris(cur).replace(/ (County|Constituency|Ward)$/, ''),
    regionOpts: [],
    placeLabel: real
      ? 'Kenya'
      : cur.region !== loc.county
        ? cur.region
        : cur.seat === 'mp'
          ? loc.cons
          : cur.seat === 'mca'
            ? loc.ward
            : cur.region,
    placeAria: 'Location: ' + (real ? 'Kenya' : juris(cur)) + '. Change location',
    openLoc: () => app.setState({ locSheet: true, more: false }),
    closeLoc: () => app.setState({ locSheet: false }),
    locOpen: scr === 'home' && !!s.locSheet,
    allKenya: () => app.setState({ seat: 'pres', locSheet: false, q: '', more: false }),
    locHint:
      'Your MP comes from your constituency and your MCA from your ward. This also sets Your Area in Settings.',
    hasSugs: sugs.length > 0,
    sugs: sugs,
    blurb: real
      ? 'Two Declared Candidates For 2027. Verified Records And Polls Appear Here As They Are Sourced.'
      : 'The Top Two In The ' + juris(cur) + ' Poll. Compare Their Records, Then Rate Their Pledges.',
    onRegion: (e) => {
      const to = e.target.value;
      if (to === 'Kenya') app.setState({ seat: 'pres', q: '', more: false });
      else app.setState({ region: to, seat: cur.seat === 'pres' ? 'gov' : cur.seat, q: '', more: false });
    },
    seats: d.seats.map((st) => {
      const on = st.id === cur.seat;
      return {
        label: st.label,
        on: on,
        bg: on ? '#ffffff' : 'rgba(255,255,255,0.12)',
        fg: on ? '#0c0c0c' : '#ffffff',
        pick: () => app.setState({ seat: st.id, region: homeRegion, q: '', more: false }),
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
    validate: need(() => app.setState({ valid: Object.assign({}, s.valid || {}, { [vKey]: !valid }) })),
    sg: {
      name: S.name,
      first: S.first,
      party: S.party,
      pollTag: S.pollTag,
      rating: S.rating,
      gs: S.gs,
      hasGs: S.hasGs,
      color: S.color,
      msText: real ? 'Pending' : S.ms + '/6',
      msLabel: real ? 'Campaign milestones pending' : S.ms + ' of 6 campaign milestones reached',
      segs: segs('var(--line)'),
      segsD: segs('rgba(255,255,255,0.18)'),
      next: real
        ? 'Awaiting verified campaign data'
        : S.msNext
          ? 'Next: ' + S.msNext
          : 'All milestones reached',
      ups: ups,
      noUps: !ups.length,
      noCms: !cms.length,
      room: room + (real ? '' : ' \u00b7 sample'),
      upsEmpty:
        'No channel connected yet. Updates show here only from this candidate\u2019s authorised channel.',
      cmsEmpty: 'No comments yet. Tap + to start this discussion.',
      cms: cms,
      valid: valid,
      valLabel: valid ? 'Validated' : 'Validate Candidate',
      valBg: valid ? 'var(--green-press)' : 'var(--green)',
      valCircle: valid ? '#ffffff' : 'rgba(255,255,255,0.22)',
      valTick: valid ? '#008a39' : '#ffffff',
      valCount: (S.val + (valid ? 1 : 0)).toLocaleString('en'),
      valRest:
        (S.val + (valid ? 1 : 0) === 1 ? 'citizen has validated ' : 'citizens have validated ') + S.first,
    },
    fields: d.F.map((n, i) =>
      real
        ? { name: n, a: '\u2014', b: '\u2014', aW: '0%', bW: '0%' }
        : { name: n, a: A.f[i], b: B.f[i], aW: A.f[i] + '%', bW: B.f[i] + '%' },
    ),
    fieldsHint: real
      ? 'Not yet rated'
      : leadsA > leadsB
        ? A.first + ' leads ' + leadsA + ' of 5'
        : leadsB > leadsA
          ? B.first + ' leads ' + leadsB + ' of 5'
          : 'Level',
    pollHint: real ? 'Not yet sourced' : A.poll + '% vs ' + B.poll + '%',
    pollRows: cur.cands.map((c, i) => ({
      name: c.name,
      pollText: real ? '\u2014' : c.poll + '%',
      w: real ? '0%' : Math.min(100, c.poll * 2) + '%',
      color: i === pr[0] ? 'var(--bar)' : i === pr[1] ? 'var(--charbar)' : 'var(--muted)',
    })),
    seatLabel: cur.seatLabel,
    noMatch: noMatch,
    a: A,
    b: B,
    pair: pairM,
    hasMore: extras.length > 0,
    moreCount: extras.length,
    moreOpen: false,
    extras: extras,
    toggleMore: cmp.open,
    go: () =>
      app.setState({
        from: null,
        screen: 'compare',
        region: homeRegion,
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
