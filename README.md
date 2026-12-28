# Mtaji Connect

Compare candidates for any seat in Kenya: records, polls and manifestos side by side.

A phone-first web app built with React and Vite.

## Run it

```bash
npm install
npm run dev      # local development
npm test         # behaviour tests
npm run build    # production files in dist/
```

## What is here

| Path              | What it holds                                                           |
| ----------------- | ----------------------------------------------------------------------- |
| `src/App.jsx`     | App state, timers, and which screen or sheet is showing                 |
| `src/model/`      | `viewModel.js` turns state into what the screens render; saved settings |
| `src/data/`       | `api.js` reads and writes the database; list of Kenyan places           |
| `src/screens/`    | Home, Candidates, Feed, Polls                                           |
| `src/sheets/`     | Manifestos, Settings, Account, Location, Evidence and other pop-ups     |
| `src/components/` | Bottom navigation, poll card and icons                                  |
| `src/admin/`      | The staff dashboard, served at `/admin/`                                |

## Admin dashboard

Open `/admin/`. Admins manage candidates, photos, pledges, track records, scores, milestones, updates, polls and the
team. Reviewers handle evidence, comments, flags and track records. The database enforces these roles, not the page.

To make the first admin:

1. In Supabase, open Authentication > Users and add a user with an email and password.
2. Run this in the SQL Editor with that email:

```sql
insert into private.staff select id, 'admin' from auth.users where email = 'you@example.com';
```

After that, add people on the Team page once they have signed in.

## Sign-in

People sign in with a code sent on WhatsApp. In Supabase, open Authentication > Providers > Phone, turn it on and
choose Twilio Verify with a WhatsApp sender. Until then the app cannot send codes. Staff can use email and password.

## Before launch

- **ID checks** have no provider yet. Voting, commenting, pledges, validating and evidence need a checked ID, so they
  stay closed until one is connected. It must be connected on a server, never in the browser.
- **Search engines** are told not to index the site (`index.html`). Remove that tag at launch.
- **Predictions** link to Mtajiri.com. None are created here.

## Database

`supabase/migrations/` holds the full Supabase database: places, races, candidates, polls, votes, comments, evidence
and who may do what. `npm test` runs it on an in-memory Postgres and checks the access rules.

- National ID numbers are never stored. `private.identity_checks` keeps a keyed hash, which limits each ID to one account.
- Votes are private. Only the totals are public.
- Nothing about a candidate can be published without a source.

## Credits

Place names: kenya-locations, with data from IEBC and KNBS (CC BY 4.0).
