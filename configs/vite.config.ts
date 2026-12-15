import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { createViteConfig, prePaintPlugin } from "@brain-bbqs/config/vite";
// With the extension: Vite's native config loader (its future default) refuses extensionless
// imports between config files.
import { THEME_KEY } from "../src/lib/settings.ts";

/** Every page of the site; each is built to the same path under dist/. */
const PAGES = ["index.html", "faq/index.html", "code-of-conduct/index.html", "previous-editions/index.html"];

export default defineConfig(
  createViteConfig({
    rootDir: new URL("..", import.meta.url),
    overrides: {
      plugins: [prePaintPlugin({ themeKey: THEME_KEY })],
      build: {
        rollupOptions: {
          input: PAGES.map((page) => fileURLToPath(new URL(`../${page}`, import.meta.url))),
        },
      },
    },
  }),
);
