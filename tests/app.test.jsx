import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App.jsx';
import PLACES from '../src/data/places.json';

const click = (name, root = screen) => fireEvent.click(root.getAllByRole('button', { name })[0]);
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const openCandidates = (seat) => {
  render(<App />);
  if (seat) click(seat);
  click('Get Started');
};

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollTo = () => {};
});
afterEach(cleanup);

describe('places', () => {
  it('covers every county, constituency and ward', () => {
    const cons = Object.values(PLACES).flatMap((c) => Object.values(c));
    expect([Object.keys(PLACES).length, cons.length, cons.flat().length]).toEqual([47, 290, 1450]);
  });
});

describe('demo label', () => {
  it('stays visible on every screen', () => {
    openCandidates('Governor');
    for (const tab of ['Feed', 'Polls', 'Home']) {
      click(tab);
      expect(screen.getByRole('note').textContent).toContain('sample figures');
    }
  });
});

describe('main path', () => {
  it('goes from Home to Candidates to Manifestos', () => {
    openCandidates('Governor');
    expect(screen.getByText('Campaign milestones')).toBeTruthy();
    click('Manifestos');
    expect(screen.getByRole('dialog').textContent).toContain('Strength index');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('never invents figures for the real presidential candidates', () => {
    openCandidates();
    const text = document.body.textContent;
    expect(text).toContain('Poll pending');
    expect(text).toContain('Awaiting records');
    expect(text).not.toMatch(/\d+%/);
  });

  it('opens the Woman Rep race for the county', () => {
    openCandidates('Woman Rep');
    expect(screen.getByText(/^Woman Rep · Nairobi$/)).toBeTruthy();
    click('Polls');
    expect(screen.getByRole('heading', { name: 'Woman Rep Poll' })).toBeTruthy();
  });

  it('finds a ward by search', () => {
    render(<App />);
    type('Search by name, region or seat', 'kitengela');
    fireEvent.click(screen.getByText(/Ward · Kajiado East/));
    expect(screen.getByRole('button', { name: /Kitengela Ward/ })).toBeTruthy();
  });

  it('opens a poll from Polls and returns with Back', () => {
    openCandidates('Governor');
    click('Polls');
    click(/^Open MP poll/);
    click('Back to My Polls');
    expect(screen.getByRole('button', { name: 'Polls' }).getAttribute('aria-pressed')).toBe('true');
  });
});

describe('verified account', () => {
  it('blocks a vote until the ID step is complete, then allows it', () => {
    openCandidates('Governor');
    click('Polls');
    const votes = () => screen.queryAllByRole('radio', { name: /^Vote / });
    const before = votes().length;
    fireEvent.click(votes()[0]);
    expect(screen.getByRole('dialog').textContent).toContain('need a verified account');

    type('Full name', 'Test Citizen');
    type('Phone number', '0700000000');
    type('Create a PIN', '1234');
    click('Continue');
    click('Verify My ID');
    expect(screen.getByRole('dialog').textContent).toContain('Enter the number on your national ID.');
    type('National ID number', '12345678');
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('checkbox'));
    click('Verify My ID');
    click('Done');

    fireEvent.click(votes()[0]);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(votes().length).toBeLessThan(before);
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/Test Citizen|0700000000|1234/);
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
