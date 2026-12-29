import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App.jsx';
import * as api from '../src/data/api.js';
import PLACES from '../src/data/places.json';
import { shapeRace } from '../src/model/races.js';

vi.mock('../src/data/api.js', async (real) => {
  const actual = await real();
  const fakes = Object.keys(actual).filter(
    (k) => !['photoUrl', 'toPhone', 'weakPin', 'explain', 'PAGE_OF_PROJECTS'].includes(k),
  );
  return { ...actual, ...Object.fromEntries(fakes.map((k) => [k, vi.fn(async () => null)])) };
});

const DAY = 86400000;
const at = (days) => new Date(Date.now() + days * DAY).toISOString();
const candidate = (id, name, more) => ({
  id,
  full_name: name,
  short_name: name.split(' ')[0],
  party: 'Test Party',
  photo_path: null,
  candidate_scores: [],
  candidate_milestones: [],
  track_records: [],
  pledges: [],
  candidate_updates: [],
  comments: [],
  candidate_tallies: null,
  preference_tallies: [],
  ...more,
});
const nairobi = { counties: { name: 'Nairobi' }, constituencies: null, wards: null };
const RACES = () =>
  [
    { id: 1, seat: 'president', candidates: [candidate(1, 'Asha One'), candidate(2, 'Ben Two')], polls: [] },
    {
      id: 2,
      seat: 'governor',
      ...nairobi,
      candidates: [candidate(3, 'Caro Three'), candidate(4, 'Dan Four')],
      polls: [{ id: 9, opens_at: at(-1), closes_at: at(5), likes: 0, poll_tallies: [] }],
    },
    { id: 3, seat: 'woman_rep', ...nairobi, candidates: [], polls: [] },
  ].map((r) => shapeRace(r, api.photoUrl));
const MINE = {
  id: 'u1',
  name: 'Test',
  verified: true,
  home: { county: 'Nairobi', cons: 'Westlands', ward: 'Kitisuru' },
  votes: {},
  pledges: {},
  prefs: {},
  valid: {},
  likes: {},
  flags: {},
  evidence: [],
  registered: {},
};

const click = (name, root = screen) => fireEvent.click(root.getAllByRole('button', { name })[0]);
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const open = async (seat) => {
  render(<App />);
  await screen.findAllByText('Asha One');
  if (seat) click(seat);
  click('Get Started');
};
const signIn = async () => {
  type('Phone number', '0700 000 000');
  type('PIN', '482915');
  click('Sign In', within(screen.getByRole('dialog', { name: 'Account' })));
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  Element.prototype.scrollTo = () => {};
  api.loadRaces.mockImplementation(async () => ({ races: RACES(), trending: [2] }));
  api.onUser.mockImplementation(() => () => {});
  api.searchCandidates.mockResolvedValue([]);
  api.searchProjects.mockResolvedValue([]);
  api.signIn.mockResolvedValue({ id: 'u1' });
  api.createAccount.mockResolvedValue({ id: 'u1' });
  api.loadMine.mockResolvedValue(MINE);
});
afterEach(cleanup);

describe('places', () => {
  it('covers every county, constituency and ward', () => {
    const cons = Object.values(PLACES).flatMap((c) => Object.values(c));
    expect([Object.keys(PLACES).length, cons.length, cons.flat().length]).toEqual([47, 290, 1450]);
  });
});

describe('main path', () => {
  it('goes from Home to Candidates to Manifestos', async () => {
    await open('Governor');
    expect(screen.getByText('Campaign milestones')).toBeTruthy();
    click('Manifestos');
    expect(screen.getByRole('dialog').textContent).toContain('Strength index');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('never invents figures when nothing has been recorded', async () => {
    await open();
    const text = document.body.textContent;
    expect(text).toContain('Poll pending');
    expect(text).toContain('Awaiting records');
    expect(text).not.toMatch(/\d+%/);
  });

  it('says so when a seat has no candidates', async () => {
    await open('Woman Rep');
    expect(screen.getByText(/^Woman Rep · Nairobi$/)).toBeTruthy();
    expect(screen.getAllByText('No Candidate Yet').length).toBeGreaterThan(0);
  });

  it('finds a ward by search', async () => {
    render(<App />);
    type('Search by name, region or seat', 'kitengela');
    fireEvent.click(screen.getByText(/Ward · Kajiado East/));
    expect(screen.getByRole('button', { name: /Kitengela Ward/ })).toBeTruthy();
  });

  it('finds a candidate by name', async () => {
    const [, race] = RACES();
    api.searchCandidates.mockResolvedValue([{ id: 2, name: 'Caro Three', race }]);
    render(<App />);
    type('Search by name, region or seat', 'caro');
    fireEvent.click(await screen.findByText('Caro Three'));
    click('Get Started');
    expect(screen.getByText(/^Governor · Nairobi$/)).toBeTruthy();
  });

  it('opens a poll from Polls and returns with Back', async () => {
    await open('Governor');
    click('Polls');
    click(/^Open Governor poll/);
    click('Back to My Polls');
    expect(screen.getByRole('button', { name: 'Polls' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('offers to try again when nothing loads', async () => {
    api.loadRaces.mockRejectedValue(new TypeError('Failed to fetch'));
    render(<App />);
    expect((await screen.findByRole('alert')).textContent).toContain('Could not load');
    api.loadRaces.mockImplementation(async () => ({ races: RACES(), trending: [] }));
    click('Try Again');
    await screen.findAllByText('Asha One');
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('project search', () => {
  const project = () => ({
    id: 1,
    title: 'Ring road tarmacked',
    category: 'Roads',
    status: 'completed',
    year: 2025,
    verified: true,
    source: 'https://example.com/road',
    leader: { id: 4, name: 'Dan Four', race: RACES()[1] },
  });

  it('starts with the leader on show, then filters by type, words and all leaders', async () => {
    api.searchProjects.mockResolvedValue([project()]);
    await open('Governor');
    click('Search Projects By Leader Or Type');
    await screen.findByText('Ring road tarmacked');
    expect(api.searchProjects).toHaveBeenLastCalledWith({ text: '', type: null, candidateId: 3 });
    click('Health');
    click('All Leaders');
    type('Search projects', 'dan');
    await vi.waitFor(() =>
      expect(api.searchProjects).toHaveBeenLastCalledWith({ text: 'dan', type: 'Health', candidateId: null }),
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the leader behind a project', async () => {
    api.searchProjects.mockResolvedValue([project()]);
    await open();
    click('Search Projects By Leader Or Type');
    fireEvent.click(await screen.findByRole('button', { name: /^Dan Four/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText(/^Governor · Nairobi$/)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Dan Four' })).toBeTruthy();
  });

  it('says when nothing matches and offers a retry when the search fails', async () => {
    await open('Woman Rep');
    click('Search Projects By Leader Or Type');
    await screen.findByText(/No projects added yet/);
    api.searchProjects.mockRejectedValue(new TypeError('Failed to fetch'));
    click('Roads');
    await screen.findByText(/Could not search/);
    api.searchProjects.mockResolvedValue([]);
    click('Try Again');
    await screen.findByText(/No projects match/);
  });
});

describe('taking part', () => {
  it('asks for sign-in first, then needs two taps to vote', async () => {
    await open('Governor');
    click('Polls');
    click('Vote Caro');
    expect(screen.getByRole('dialog').textContent).toContain('Sign in first to take part.');
    await signIn();
    expect(api.signIn).toHaveBeenCalledWith('+254700000000', '482915');
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    click('Vote Caro');
    expect(api.votePoll).not.toHaveBeenCalled();
    click('Confirm Caro');
    expect(api.votePoll).toHaveBeenCalledWith(9, 2, 3);
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/700000000|482915/);
  });

  it('asks someone new for their name and home, and does not let them vote before an ID check', async () => {
    api.loadMine.mockResolvedValue({ ...MINE, name: 'Citizen', verified: false, home: null });
    await open('Governor');
    click('Polls');
    click('Vote Caro');
    click('New Here? Create An Account');
    type('Phone number', '0700000000');
    type('Choose a PIN', '123456');
    click('Create Account');
    expect(screen.getByRole('alert').textContent).toContain('too easy to guess');
    type('Choose a PIN', '482915');
    click('Create Account');
    expect(api.createAccount).toHaveBeenCalledWith('+254700000000', '482915');
    await screen.findByLabelText('Full name');
    type('Full name', 'New Person');
    type('Home constituency', 'Langata');
    click('Save');
    expect(api.saveProfile.mock.calls[0].slice(0, 2)).toEqual(['u1', 'New Person']);
    expect(api.saveProfile.mock.calls[0][2].cons).toBe('Langata');
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    click('Vote Caro');
    expect(screen.getByRole('dialog').textContent).toContain('ID Checks Are Not Open Yet');
    expect(api.votePoll).not.toHaveBeenCalled();
  });

  it('shows why sign-in was refused', async () => {
    api.signIn.mockRejectedValue({ code: 'invalid_credentials', message: 'Invalid login credentials' });
    await open('Governor');
    click('Polls');
    click('Vote Caro');
    await signIn();
    expect((await screen.findByRole('alert')).textContent).toContain('do not match an account');
  });
});

describe('choosing a PIN', () => {
  it('refuses short, repeated, running and phone-number PINs', () => {
    const weak = (pin) => api.weakPin(pin, '+254712345678') !== null;
    for (const pin of ['', '48291', '48291a', '111111', '121212', '123123', '123456', '987654', '712345'])
      expect([pin, weak(pin)]).toEqual([pin, true]);
    for (const pin of ['482915', '90417263']) expect([pin, weak(pin)]).toEqual([pin, false]);
  });
});

describe('preferences', () => {
  it('remembers dark view after a reload', () => {
    const { unmount } = render(<App />);
    click('Switch to dark view');
    unmount();
    render(<App />);
    expect(document.querySelector('.app.dark')).toBeTruthy();
  });
});
