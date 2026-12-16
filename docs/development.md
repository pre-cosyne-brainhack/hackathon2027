# Development

## Local development

```bash
npm ci
npm run dev              # the page, with hot reload
npm test                 # unit tests (add `:coverage`, or `:watch`)
npm run test:integration # Playwright, against a fresh build
npm run lint && npm run typecheck
```

Set `PLAYWRIGHT_CHROMIUM_PATH` to reuse a browser already on the machine instead of `npx playwright install`.

## Deployment

Every push to `main` builds the site and publishes it to the `gh-pages` branch, and every pull request gets a preview under `pr-preview/`.
For both to be served, the repository's Pages settings must deploy from the `gh-pages` branch.

The site follows the conventions of the [BBQS web-app template](https://github.com/brain-bbqs/bbqs-web-app-template) and is built on its shared [`@brain-bbqs/*` packages](https://github.com/brain-bbqs/bbqs-web-components).

## Live test injections

| URL                       | What it should look like                                                                                                  | Try it                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `?test&applications_open` | Both "apply" buttons read "Apply now" and point at a placeholder form on example.org                                      | [Open](https://pre-cosyne-brainhack.github.io/hackathon2027/?test&applications_open) |
| `?test&static_maps`       | Both maps without OpenStreetMap's content: the hotel map shows its pins on a plain background, and the venue map is blank | [Open](https://pre-cosyne-brainhack.github.io/hackathon2027/?test&static_maps)       |

`?test` alone (without one of the above) is a no-op that never changes anything by itself.

Every fake is obviously fake (the placeholder form's URL contains `test-injection`) so it is never mistaken for the real thing.
Nothing is written to `localStorage`, so all of the above are safe to try at any time.

`static_maps` exists for the Chromatic snapshots: map tiles and the embedded map change whenever OpenStreetMap's data does, which would show up as a diff with no change of ours behind it.
The pins, tooltips and cards are still the real ones.

`applications_open` hands the placeholder URL to the same code that will render the real form's URL once `APPLICATION_URL` is set, so what the page shows is the real open state rather than a mockup beside it.

Add a row here for every injection the page grows.

## Visual snapshots

`npm run test:chromatic` runs `tests/chromatic/` (every page, in both themes, at each of the shared viewports) and writes Chromatic archives under `test-results/`.
On every push, the Chromatic (Playwright) workflow builds those archives into a Storybook and uploads it to Chromatic with the `CHROMATIC_PLAYWRIGHT_PROJECT_TOKEN` secret; review and accept the changes there, from the check on the pull request.
A fork's pull request, or a branch Dependabot pushed, has no access to that secret, so the Chromatic publish workflow uploads its build instead, from the default branch.

Read the template's [`visual-snapshots` guidance](https://github.com/brain-bbqs/bbqs-web-app-template/blob/main/.claude/skills/visual-snapshots/SKILL.md) before adding a snapshot or reading a diff that no change explains.

## The daily check of the live site

Every day at 13:23 UTC, the Production check workflow runs `tests/production/` against https://pre-cosyne-brainhack.github.io/hackathon2027/: each page answers and loads with no script, console or request errors and no broken images, the hotel map draws its tiles, the venue map's embed loads, and every outside link still answers (a host that refuses automated visitors, with 401, 403, 429 or 999, is given the benefit of the doubt).
A failure that survives two retries opens an issue labeled `production-check` and assigned to the maintainer (the `PRODUCTION_CHECK_ASSIGNEE` repository variable, or CodyCBakerPhD when it is unset), or comments on the one already open; GitHub emails the assignee either way.
The first passing run closes it.

Scheduled runs only check the site once `main` is the default branch, since that is what is deployed; run it by hand from the Actions tab at any time.
Locally, `npm run test:production` does the same, and `PRODUCTION_URL=http://localhost:4173/ npm run test:production` points it at `npm run preview` instead.

## The organizing reminder

On October 15, 2027, the Organizing reminder workflow comments on [issue #16](https://github.com/pre-cosyne-brainhack/hackathon2027/issues/16), reopening it if needed, and mentions the same maintainer as the daily check, so GitHub emails them to start organizing the 2028 edition.
Run it by hand from the Actions tab to test it.
