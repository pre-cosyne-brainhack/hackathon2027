<p align="center">
  <img src="src/assets/logo.svg" width="120" alt="Pre-COSYNE Brainhack 2027 logo"/>
  <h1 align="center">Pre-COSYNE Brainhack 2027</h1>
  <p align="center">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-yellow.svg" alt="License: MIT"></a>
    <a href="https://github.com/prettier/prettier"><img alt="code style: prettier" src="https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat"></a>
  </p>
</p>

The website of the Pre-COSYNE Brainhack 2027: two days of open hacking and hands-on torch_brain training at Mila, Montréal, on March 9–10, 2027, right before COSYNE.

It is served at <https://pre-cosyne-brainhack.github.io/hackathon2027/>.

## Common edits

- **Open applications:** set `APPLICATION_URL` in [`src/lib/applications.ts`](src/lib/applications.ts) to the form's URL. Every "apply" button on the page follows it.
- **Swap in the logo:** replace [`src/assets/logo.svg`](src/assets/logo.svg) (a placeholder for now), or point the pages' references to it at a new file.
- **Change the content:** everything a visitor reads is in [`index.html`](index.html), [`faq/index.html`](faq/index.html) and [`code-of-conduct/index.html`](code-of-conduct/index.html).

Bump the version in `package.json` and add a line to `CHANGELOG.md` with each change (see [`AGENTS.md`](AGENTS.md)); the Version Check workflow enforces the bump.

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

Every push to `main` builds the page and publishes it to the `gh-pages` branch, and every pull request gets a preview under `pr-preview/`.
For both to be served, the repository's Pages settings must deploy from the `gh-pages` branch.

The page follows the conventions of the [BBQS web-app template](https://github.com/brain-bbqs/bbqs-web-app-template) and is built on its shared [`@brain-bbqs/*` packages](https://github.com/brain-bbqs/bbqs-web-components).

The Montréal skyline photo is by Arild Vågen, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), via Wikimedia Commons.
