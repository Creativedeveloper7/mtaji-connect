import { Component } from 'react';
import * as api from './data/api.js';
import { INITIAL_STATE } from './model/initialState.js';
import { loadPrefs, savePrefs } from './model/storage.js';
import { buildView } from './model/viewModel.js';
import BottomNav from './components/BottomNav.jsx';
import Home from './screens/Home.jsx';
import Candidates from './screens/Candidates.jsx';
import Feed from './screens/Feed.jsx';
import Polls from './screens/Polls.jsx';
import SettingsSheet from './sheets/SettingsSheet.jsx';
import PredictionsSheet from './sheets/PredictionsSheet.jsx';
import ActionsSheet from './sheets/ActionsSheet.jsx';
import ManifestosSheet from './sheets/ManifestosSheet.jsx';
import ProjectsSheet from './sheets/ProjectsSheet.jsx';
import CompareSheet from './sheets/CompareSheet.jsx';
import LocationSheet from './sheets/LocationSheet.jsx';
import EvidenceSheet from './sheets/EvidenceSheet.jsx';
import AccountSheet from './sheets/AccountSheet.jsx';

const SWITCH_EVERY = 7000;
const REFRESH_EVERY = 60000;

const prefersReducedMotion = () =>
  !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Holds all app state. `buildView` turns that state into everything the screens need to render.
 * It also uses a few underscore fields on this instance, which do not trigger a render:
 *   _view   what is on screen now, read by the timers
 *   _hold   do not auto-switch candidates before this time
 *   _prog   ignore rail scroll events before this time (the app itself is scrolling)
 *   _backY  scroll position to restore when going back
 */
export default class App extends Component {
  state = { ...INITIAL_STATE, ...loadPrefs() };

  componentDidMount() {
    this._timer = setInterval(() => {
      const v = this._view || {};
      const held = Date.now() < (this._hold || 0);
      if (prefersReducedMotion() || !v.active || v.sheetOpen || v.setOpen || !v.auto || held) return;
      this.setSight(v.sight ? 0 : 1, false);
    }, SWITCH_EVERY);
    this._ticker = setInterval(() => {
      if (!document.hidden) this.refresh();
    }, REFRESH_EVERY);
    this._stop = api.onUser((user) => this.setUser(user));
    this.refresh();
    window.addEventListener('keydown', this.onKeyDown);
  }

  componentDidUpdate(_, before) {
    savePrefs(this.state);
    const { loc, focus } = this.state;
    this.showWanted();
    const missing = focus && !this.state.live.races.some((r) => r.id === focus);
    if (loc !== before.loc || (focus !== before.focus && missing)) this.refresh();
  }

  componentWillUnmount() {
    clearInterval(this._timer);
    clearInterval(this._ticker);
    clearTimeout(this._typing);
    this._stop();
    window.removeEventListener('keydown', this.onKeyDown);
  }

  /** Load the races on show and, when signed in, this person's own choices. The latest call wins. */
  refresh = async () => {
    const turn = (this._turn = (this._turn || 0) + 1);
    const { loc, focus, follow } = this.state;
    const ids = Object.keys(follow || {}).filter((id) => follow[id]);
    try {
      const [live, mine] = await Promise.all([
        api.loadRaces(loc, (focus ? [focus, ...ids] : ids).map(Number)),
        this._user ? api.loadMine(this._user) : null,
      ]);
      if (turn === this._turn) this.setState({ live: { status: 'ready', ...live }, mine });
    } catch {
      // Keep what is already on screen; only say so if there is nothing to show.
      if (turn === this._turn)
        this.setState((s) => ({ live: { ...s.live, status: s.live.races.length ? 'ready' : 'failed' } }));
    }
  };

  /** Bring a leader chosen elsewhere into view, once their race has loaded. */
  showWanted() {
    const { want, live } = this.state;
    const race = want && live.races.find((r) => r.id === want.race);
    if (!race) return;
    const at = Math.max(
      0,
      race.cands.findIndex((c) => c.id === want.id),
    );
    this.setState((s) => ({ want: null, pick: { ...s.pick, [race.id]: at > 1 ? [0, at] : null } }));
    this.setSight(Math.min(at, 1), true);
  }

  setUser(user) {
    if (user?.id === this._user?.id) return;
    this._user = user;
    if (!user) this.setState({ mine: null });
    this.refresh();
  }

  /** Do something that changes the database, then reload. Errors go to `errKey`, or the notice bar. */
  run = async (job, then, errKey = 'notice') => {
    if (this.state.busy) return;
    this.setState({ busy: true, notice: '' });
    let failed = null;
    try {
      await job();
    } catch (error) {
      failed = error;
    }
    this.setState({ busy: false, ...(failed && { [errKey]: api.explain(failed) }) });
    if (!failed && then) then();
    await this.refresh();
  };

  /** Sign in or create an account. Someone new is then asked for their name and home area. */
  enter = async (how, phone, pin) => {
    this.setState({ busy: true });
    try {
      this._user = await how(phone, pin);
      const mine = await api.loadMine(this._user);
      const isNew = !mine.home;
      this.setState((s) => ({
        busy: false,
        mine,
        gate: false,
        aPin: '',
        acct: isNew ? 'details' : null,
        aName: '',
        aHome: s.loc,
      }));
    } catch (error) {
      this.setState({ busy: false, aErr: api.explain(error) });
    }
  };

  /** Places and seats match as you type; candidates are looked up once typing pauses. */
  search(q) {
    this.setState({ q, hits: [] });
    clearTimeout(this._typing);
    if (q.trim().length < 2) return;
    this._typing = setTimeout(async () => {
      const hits = await api.searchCandidates(q.trim()).catch(() => []);
      if (this.state.q === q) this.setState({ hits });
    }, 250);
  }

  /** Escape closes the topmost sheet. */
  onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    const v = this.view;
    if (v.acctOpen) v.ac.close();
    else if (v.evOpen) v.evf.close();
    else if (v.locOpen) v.closeLoc();
    else if (v.projectsOpen) v.projects.close();
    else if (v.cmpOpen) v.cmp.close();
    else if (v.sheetOpen) v.closeSheet();
    else if (v.actOpen) v.closeAct();
    else if (v.predOpen) v.closePred();
    else if (v.setOpen) v.closeSet();
  };

  /** Bring candidate 0 or 1 into view. A tap pauses auto-switching for 12 seconds. */
  setSight(i, byUser) {
    if (byUser) this._hold = Date.now() + 12000;
    this._prog = Date.now() + 900;
    this.setState({ sight: i });
    const rail = document.querySelector('[data-rail]');
    if (rail) {
      rail.scrollTo({
        left: i ? rail.scrollWidth : 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  }

  scrollTo(selector) {
    const scroller = document.querySelector('[data-scroll]');
    const el = selector ? document.querySelector(selector) : null;
    if (scroller) {
      scroller.scrollTo({
        top: el ? Math.max(0, el.offsetTop - 12) : 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  }

  render() {
    const v = (this.view = buildView(this));
    return (
      <>
        {(v.notice || v.failed) && (
          <p className="notice" role="alert">
            {v.notice || 'Could not load. Check your internet.'}
            <button onClick={v.notice ? v.clearNotice : v.retry}>{v.notice ? 'Close' : 'Try Again'}</button>
          </p>
        )}
        <div className={v.themeClass}>
          {v.isHome && <Home v={v} />}
          {v.isCompare && <Candidates v={v} />}
          {v.isFeed && <Feed v={v} />}
          {v.isPolls && <Polls v={v} />}
          {v.showNav && <BottomNav v={v} />}
          {v.setOpen && <SettingsSheet v={v} />}
          {v.predOpen && <PredictionsSheet v={v} />}
          {v.actOpen && <ActionsSheet v={v} />}
          {v.sheetOpen && <ManifestosSheet v={v} />}
          {v.projectsOpen && <ProjectsSheet v={v} />}
          {v.cmpOpen && <CompareSheet v={v} />}
          {v.locOpen && <LocationSheet v={v} />}
          {v.evOpen && <EvidenceSheet v={v} />}
          {v.acctOpen && <AccountSheet v={v} />}
        </div>
      </>
    );
  }
}
