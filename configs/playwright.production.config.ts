import { defineConfig } from "@playwright/test";
import { createPlaywrightConfig } from "@brain-bbqs/config/playwright";

/** The live site the daily check visits; PRODUCTION_URL points it elsewhere (a local preview, say). */
const PRODUCTION_URL = process.env.PRODUCTION_URL ?? "https://pre-cosyne-brainhack.github.io/hackathon2027/";

export default defineConfig(
  createPlaywrightConfig({
    rootDir: new URL("..", import.meta.url),
    testDir: "../tests/production",
    webServer: false,
    overrides: {
      // The live site depends on services outside this repository; a failure has to survive two
      // retries before it is reported, so a passing hiccup never reaches anyone's inbox.
      retries: 2,
      use: {
        baseURL: PRODUCTION_URL.endsWith("/") ? PRODUCTION_URL : `${PRODUCTION_URL}/`,
        trace: "retain-on-failure",
      },
    },
  }),
);
