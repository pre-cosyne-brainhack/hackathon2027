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

## Live test injections

| URL                       | What it should look like                                                             | Try it                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `?test&applications_open` | Both "apply" buttons read "Apply now" and point at a placeholder form on example.org | [Open](https://pre-cosyne-brainhack.github.io/hackathon2027/?test&applications_open) |

`?test` alone (without one of the above) is a no-op that never changes anything by itself.

Every fake is obviously fake (the placeholder form's URL contains `test-injection`) so it is never mistaken for the real thing.
Nothing is written to `localStorage`, so all of the above are safe to try at any time.

`applications_open` hands the placeholder URL to the same code that will render the real form's URL once `APPLICATION_URL` is set, so what the page shows is the real open state rather than a mockup beside it.

Add a row here for every injection the page grows.
