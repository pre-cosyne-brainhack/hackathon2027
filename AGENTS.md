# Agent instructions

## What this repository is

The website of the Pre-COSYNE Brainhack 2027: one static page, served from GitHub Pages at `pre-cosyne-brainhack.github.io/hackathon2027/`.
It is built the way the [BBQS web-app template](https://github.com/brain-bbqs/bbqs-web-app-template) builds its apps (Vite and strict TypeScript, the shared `@brain-bbqs/*` packages, Vitest and Playwright, a version stamp and a What's New modal fed by `CHANGELOG.md`), so the conventions below are that template's, minus what a single advertising page has no use for (Storybook, Chromatic, Codecov, the setup skill).

| Where                      | What it is                                                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.html`               | All of the page's content: hero, tracks, schedule, venue, hotels, apply, FAQ, code of conduct, hosts and footer. It reads fine with no JS. |
| `src/style.css`            | The shared tokens, shell and controls from `@brain-bbqs/ui`, then this page's own rules.                                                   |
| `src/main.ts`              | The wiring: the shell's three shared behaviors (version stamp, What's New, theme toggle), then the application state.                      |
| `src/lib/applications.ts`  | `APPLICATION_URL`: null until applications open. Setting it is the one change that opens applications everywhere on the page.              |
| `src/lib/testInjection.ts` | The `?test&...` live test injections (see `docs/README.md`).                                                                               |
| `src/ui/`                  | The typed id lookups (`elements.ts`) and the DOM work for the apply buttons.                                                               |
| `src/assets/logo.svg`      | A placeholder mark until the event logo is provided; replace the file (or point `index.html`'s two references at the new one).             |
| `public/`                  | Files served as-is: the Montréal skyline photo, used by the hero and as the social-preview image.                                          |

## Check the shared components first

Before adding a component, helper, style, test fixture or config, check the shared packages in [`brain-bbqs/bbqs-web-components`](https://github.com/brain-bbqs/bbqs-web-components).
They are published to npm as `@brain-bbqs/config`, `@brain-bbqs/utils`, `@brain-bbqs/ui` and `@brain-bbqs/test-utils`, and each package's README lists what it exports.
If a package already provides it, use it, passing this page's identity (storage keys, wording) as parameters rather than copying the code in.

## Content

- Event facts (dates, times, venue, links) are written once, in `index.html`. When one changes, search the whole page for it: the dates, for one, appear in the hero, the About facts, the schedule, the FAQ and the `<meta>` descriptions.
- The schedule is tentative until the organizers say otherwise, and says so on the page.
- Every hotel or venue claim should be checkable: name, street address and a map link, with no prices or availability that go stale.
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
  The changelog is visitor-facing (it feeds the "What's New" modal); those are developer tooling documented in `docs/README.md` instead.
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
- No third-party `<script>` tags, CDN includes or embeds (maps, video, analytics) in `index.html`; only this page's own bundled module loads at runtime, and outside services are reached by plain links.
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

- Unit tests live in `tests/unit/` (Vitest, node by default; a suite that needs a DOM starts with `// @vitest-environment jsdom`), integration tests in `tests/integration/` (Playwright against the built page).
- Every module under `src/lib/` has a unit test.
  DOM modules under `src/ui/` are tested in jsdom against hand-built elements.
  `src/main.ts` is tested by booting it against the real `index.html` through `tests/unit/helpers/mainHarness.ts`, one test file per boot scenario.
  `tests/unit/elements.test.ts` checks the `index.html`/`elements.ts` id contract both ways with `expectIdContract`.
- The coverage thresholds in `configs/vitest.config.ts` are a ratchet: set just below what is measured, raised as coverage improves, never lowered to make a PR pass.
- A page state worth looking at before it happens for real gets a `?test&...` injection (see `docs/README.md`).
- Use `it.each` wherever it reduces duplication.

## Verifying a change

```bash
npm ci
npm run typecheck
npm run lint
npm run test:coverage
npm run build
npm run test:integration
pre-commit run --all-files
```

Then `npm run dev` and look at it, in both themes and at phone width.
