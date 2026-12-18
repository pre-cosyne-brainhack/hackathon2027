# Agent instructions

## What this repository is

The website of the Pre-COSYNE Brainhack 2027: a home page plus FAQ and code-of-conduct pages, all static, served from GitHub Pages at `pre-cosyne-brainhack.github.io/hackathon2027/`.
It is built the way the [BBQS web-app template](https://github.com/brain-bbqs/bbqs-web-app-template) builds its apps (Vite and strict TypeScript, the shared `@brain-bbqs/*` packages, Vitest and Playwright), so the conventions below are that template's, minus what an advertising site has no use for (the footer's version stamp, What's New modal and issue links, component Storybook, Codecov, the setup skill).

| Where                                 | What it is                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                          | The home page: hero, who/what/when/where cards, apply, about and the two kinds of project (your own, or with TorchBrain), schedule, venue and its map, hotels and their map. It reads fine with no JS (the hotel map is the one part it lacks).                                                                                                         |
| `faq/`, `code-of-conduct/`            | The other pages (each an `index.html`), sharing the home page's header, navigation and footer (copied into each page: keep them in step).                                                                                                                                                                                                               |
| `src/style.css`                       | The shared tokens, shell and controls from `@brain-bbqs/ui`, then this site's own rules.                                                                                                                                                                                                                                                                |
| `src/main.ts`, `src/page.ts`          | The entry points: the home page's (the shared shell, then the application state) and the other pages' (the shared shell alone).                                                                                                                                                                                                                         |
| `src/lib/applications.ts`             | `APPLICATION_URL`: the application form (null while closed), kept in step with the Apply section of `index.html`.                                                                                                                                                                                                                                       |
| `src/lib/hotels.ts`, `src/lib/geo.ts` | The suggested hotels (coordinates, nightly rates) and the venue, which the hotel map is drawn from and the hotel cards are tested against, and the distance math (kilometers or miles).                                                                                                                                                                 |
| `src/lib/metro.ts`                    | The blue and orange metro lines' stations, which the hotel map draws, from the STM's open GTFS feed (CC BY 4.0, credited in the map's attribution).                                                                                                                                                                                                     |
| `src/lib/calendar.ts`                 | Builds the `.ics` calendar file from the schedule's sessions.                                                                                                                                                                                                                                                                                           |
| `src/lib/currency.ts`                 | The Canadian/US dollar conversion behind the hotel rates' currency toggle, at a fixed, dated rate.                                                                                                                                                                                                                                                      |
| `src/lib/unitLinks.ts`                | The unit toggles' choice in the page's address (`?distance=mi&currency=USD`, kilometers and Canadian dollars left out), so a shared link opens in its units.                                                                                                                                                                                            |
| `src/lib/testInjection.ts`            | The `?test&...` live test injections (see `docs/development.md`).                                                                                                                                                                                                                                                                                       |
| `src/ui/`                             | The typed id lookups (`elements.ts`), the shared shell (`shell.ts`: the theme toggle, and the light theme while printing), the apply buttons (`apply.ts`), the hotel map (`hotelMap.ts`), the distance and currency toggles (`units.ts`), the schedule's print and calendar buttons (`schedule.ts`) and the FAQ's links to single questions (`faq.ts`). |
| `src/assets/`                         | `logo.svg` and `logo-dark.svg`, the 2027 edition of the logo (the favicon, and the header's on the dark hero), drawn by `docs/branding/make_logo_dandi_torchbrain.py`, and the co-hosts' logos in every footer.                                                                                                                                         |
| `public/`                             | Files served as-is: the Montréal skyline photo, used by the hero and as the social-preview image.                                                                                                                                                                                                                                                       |

## Check the shared components first

Before adding a component, helper, style, test fixture or config, check the shared packages in [`brain-bbqs/bbqs-web-components`](https://github.com/brain-bbqs/bbqs-web-components).
They are published to npm as `@brain-bbqs/config`, `@brain-bbqs/utils`, `@brain-bbqs/ui` and `@brain-bbqs/test-utils`, and each package's README lists what it exports.
If a package already provides it, use it, passing this page's identity (storage keys, wording) as parameters rather than copying the code in.

## Content

- Event facts (dates, times, venue, links) live in the pages' HTML. When one changes, search every page for it: the dates, for one, appear in the hero, the at-a-glance cards above Apply, the schedule, the FAQ and the `<meta>` descriptions.
- Past events live on the organization's site, https://pre-cosyne-brainhack.github.io/, which the navigation's Past events link points to.
- A new page goes in its own folder (`name/index.html`), in the `PAGES` list in `configs/vite.config.ts`, in every page's navigation, and in the id-contract and integration tests.
- The schedule is tentative until the organizers say otherwise, and says so on the page.
  Its tables are also the source of the calendar file (`src/ui/schedule.ts` reads them, and sizes each row by its length): each day's block carries its date in `data-date`, a row's first cell is its time (`08:30–09:00`, or a start alone for a one-hour session), and a row away from Mila carries `data-offsite`, so its event has no location.
  A session for everyone spans both columns; an optional TorchBrain session sits in a `split` row, in the third column's `td.optional`.
- Every hotel or venue claim should be checkable: name, street address and a map link.
  A hotel lives in `src/lib/hotels.ts` and as a card in `index.html`, and `tests/unit/hotels.test.ts` fails until the two agree (distances are computed from the coordinates).
  Nightly rates are approximate ranges in Canadian dollars, dated in the note under the cards: refresh them, and that date, when they go stale, and `CAD_PER_USD` and `RATE_AS_OF` in `src/lib/currency.ts` with them.
- Keep the page's spelling in American English, as in the previous editions' sites.

## Development guidelines

- Always run `pre-commit` before committing and pushing changes.
- To the best of your ability, ensure tests are passing.
- Follow assertion style (actual on left, expected on right).
- Always bump the version in `package.json` appropriately when any file under `src/`, `public/`, `configs/`, `index.html`, or `package.json`/`package-lock.json` itself, is changed (`tests/` does not count).
  Bump once per PR: if the version was already bumped by earlier work on the same PR/branch and it hasn't been merged yet, do not bump it again for follow-up commits on that same PR; keep adding entries under the existing top-most `CHANGELOG.md` heading instead.
- This project has no formal releases, so there is no `## Upcoming` staging section in `CHANGELOG.md`.
  Leave a short description of the change directly under the top-most version heading (the same version just bumped in `package.json`; create the heading if it does not yet exist) under the appropriate subsection (`#### 🚀 Enhancement`, `#### 🐛 Bug Fix`, or `#### 🏠 Internal`); create the subsection if it does not yet exist; include the GitHub PR link at the end of each entry in the format `([#N](https://github.com/pre-cosyne-brainhack/hackathon2027/pull/N))`.
- Keep `CHANGELOG.md` entries to a single sentence each, roughly 25 words or fewer: what changed, from the reader's side.
  Not why, not how, which belong in the code comments and the PR.
  Prefer a single entry per PR; follow-up commits on the same PR should usually revise that entry rather than add another.
- Never mention `?test` live test injections (or any other debug-only URL override) in `CHANGELOG.md` entries.
  The changelog describes the page for its readers; those are developer tooling documented in `docs/development.md` instead.
- PR titles should be human-readable and in the past tense; they should NOT use conventional commit style.
- Keep PR descriptions as short and concise as possible: the fewest words that describe the change accurately.
  No walking the diff file by file, no restating what the code already says, no background the reviewer does not need to review it.
- Always keep the PR title and description accurate to what the branch currently does.
  When follow-up commits add, drop or change behavior, update them in place rather than leaving them describing an earlier state.
- Limit use of em-dashes in all text.
  Before committing any change to `CHANGELOG.md` or `index.html`, grep the newly added text for `—` and rewrite any hits (commas, parentheses, or separate sentences work well).
- When a request is genuinely ambiguous, ask at the end of your reply and stop there.
  Waiting for an answer is fine, there is no time pressure to guess.
  Bundle related questions into one message rather than asking them one at a time.
- Every commit must include a `Co-Authored-By` trailer identifying the tool and the model that wrote it.

## Code style

- TypeScript strict throughout; no `any`.
  The type-aware ESLint rules `configs/eslint.config.js` takes from `@brain-bbqs/config/eslint` are the floor, not a suggestion, and the pre-commit `eslint` hook runs them with `--fix`.
- Dynamic strings reach the DOM through `.textContent`, never by concatenation into `innerHTML`.
- No third-party `<script>` tags, CDN includes or embeds in the pages, with two exceptions, both OpenStreetMap: the venue map, a script-free `<iframe>` loaded lazily with no referrer, and the map tiles under the hotel map, which Leaflet (bundled from npm, the site's one runtime dependency besides `@brain-bbqs/ui`) draws.
  Only the site's own bundled modules load at runtime, and other outside services are reached by plain links.
  Keep runtime dependencies minimal and each one justified.
- Controls and icons are drawn as inline SVG stroked with `currentColor` rather than emoji: Windows renders emoji in color presentation, while a stroked path stays monochrome and follows the theme.
  Decorative emoji in body text, marked `aria-hidden`, are fine.
- Light and dark theme values come from `@brain-bbqs/ui`'s `tokens.css`, and its layout knobs are listed in that package's README.
  To add a color or change a value, redeclare it on `:root` after the imports in `src/style.css`, in a light block and two identical dark blocks updated together; never copy a shared rule in to change it.
  Every color is a token; no component carries a hex value of its own.
- Keep inline comments sparse.
  Explain non-obvious "why", never "what".
- In Markdown, give each sentence its own line rather than wrapping prose to a fixed width.

## Tests

- Unit tests live in `tests/unit/` (Vitest, node by default; a suite that needs a DOM starts with `// @vitest-environment jsdom`), integration tests in `tests/integration/` (Playwright against the built page), the Chromatic snapshots in `tests/chromatic/`, and the daily check of the live site in `tests/production/` (see `docs/development.md` for both).
- A snapshot must come out the same on every run: capture the home page through `?test&static_maps`, pin the theme with `seedTheme`, and register each state with `forEachViewport`.
- Every module under `src/lib/` has a unit test.
  DOM modules under `src/ui/` are tested in jsdom against hand-built elements.
  `src/main.ts` is tested by booting it against the real `index.html` through `tests/unit/helpers/mainHarness.ts`, one test file per boot scenario.
  `tests/unit/elements.test.ts` checks the `index.html`/`elements.ts` id contract both ways with `expectIdContract`.
- The coverage thresholds in `configs/vitest.config.ts` are a ratchet: set just below what is measured, raised as coverage improves, never lowered to make a PR pass.
- A page state worth looking at before it happens for real gets a `?test&...` injection (see `docs/development.md`).
- Use `it.each` wherever it reduces duplication.

## Verifying a change

```bash
npm ci
npm run typecheck
npm run lint
npm run test:coverage
npm run build
npm run test:integration
npm run test:chromatic
pre-commit run --all-files
```

Then `npm run dev` and look at it, in both themes and at phone width.
