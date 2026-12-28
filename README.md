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
| `src/data/`       | Counties, constituencies and wards; sample races                        |
| `src/screens/`    | Home, Candidates, Feed, Polls                                           |
| `src/sheets/`     | Manifestos, Settings, Account, Location, Evidence and other pop-ups     |
| `src/components/` | Bottom navigation and icons                                             |

## What is not real yet

A yellow demo strip shows on every screen and search engines are told not to index the site. Remove both
(`src/App.jsx`, `index.html`) only when the app runs on real, sourced data.

There is no server. Treat this as a working front end on sample data.

- **Candidates and figures** are generated in `src/data/sampleRaces.js`. The two presidential candidates are
  real people, so they show no scores or polls until sourced records exist. Keep it that way.
- **ID check** only checks that the fields are filled in. Any number passes. Log In accepts any phone and PIN.
- **Votes, comments and evidence** live in memory and are gone after a reload.
- **Predictions** are sample cards that link to Mtajiri.com.

Only viewing preferences (area, dark view, auto-switch, followed polls, saved posts) are kept, in the browser.
Names, phone numbers, PINs and ID numbers are never saved or sent.

## Credits

Place names: kenya-locations, with data from IEBC and KNBS (CC BY 4.0).
