import { Component } from 'react';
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
import CompareSheet from './sheets/CompareSheet.jsx';
import LocationSheet from './sheets/LocationSheet.jsx';
import EvidenceSheet from './sheets/EvidenceSheet.jsx';
import AccountSheet from './sheets/AccountSheet.jsx';

const SWITCH_EVERY = 7000;
const FEED_REFRESH = 6000;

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
      if ((this._view || {}).feed) this.setState((s) => ({ tick: s.tick + 1 }));
    }, FEED_REFRESH);
    window.addEventListener('keydown', this.onKeyDown);
  }

  componentDidUpdate() {
    savePrefs(this.state);
  }

  componentWillUnmount() {
    clearInterval(this._timer);
    clearInterval(this._ticker);
    window.removeEventListener('keydown', this.onKeyDown);
  }

  /** Escape closes the topmost sheet. */
  onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    const v = this.view;
    if (v.acctOpen) v.ac.close();
    else if (v.evOpen) v.evf.close();
    else if (v.locOpen) v.closeLoc();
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
        <p className="demo" role="note">
          Demo with sample figures. Not real polls or votes.
        </p>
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
          {v.cmpOpen && <CompareSheet v={v} />}
          {v.locOpen && <LocationSheet v={v} />}
          {v.evOpen && <EvidenceSheet v={v} />}
          {v.acctOpen && <AccountSheet v={v} />}
        </div>
      </>
    );
  }
}
