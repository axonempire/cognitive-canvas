// Runs after `vite build`. Writes the page's own HTML into dist/index.html, so its text is there before any script
// runs: visitors see the page sooner, and crawlers that run no scripts can read it. `src/main.tsx` then takes it over.
import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const PAGE = "dist/index.html";
const EMPTY_ROOT = '<div id="root"></div>';

// Vite is only here to load the TypeScript sources.
const vite = await createServer({ mode: "production", appType: "custom", server: { middlewareMode: true } });
const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
const content = renderToString(createElement(App));
await vite.close();

const page = await readFile(PAGE, "utf8");
if (!page.includes(EMPTY_ROOT)) throw new Error(`${PAGE} has no ${EMPTY_ROOT} to fill`);
await writeFile(PAGE, page.replace(EMPTY_ROOT, () => `<div id="root">${content}</div>`));
