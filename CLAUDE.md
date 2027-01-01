# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Spike Machines" is a personal concept piece, not a product: a single page of static copy sections scrolling over a full-viewport, animated neural-tissue canvas. Its cognitive-science theme is deliberate, and it leads visitors to the author's CV and GitHub projects. Vite + React 18 + TypeScript + Tailwind 3 + framer-motion. There is no backend, no router and no data fetching.

The repo is synced with [Lovable](https://lovable.dev): edits made there are committed here automatically, and commits pushed here show up there. Pull before starting work.

## Commands

```sh
pnpm install
pnpm dev                                  # http://localhost:8080
pnpm build                                # outputs to dist/, with the page's text already in the HTML
pnpm lint
pnpm exec tsc -p tsconfig.app.json        # type check
pnpm test                                 # all tests, once
pnpm test:watch
pnpm test src/neural/activity.test.ts     # one file
pnpm test src/neural/activity.test.ts -t "pulse"      # one test by name
```

- **Use pnpm here, but keep `package-lock.json` in step**: the host (Wasmer) builds with npm from that file. After changing a dependency, run `npm install --package-lock-only`. The two bun lockfiles come from Lovable and are not kept up to date.
- **Plain `tsc --noEmit` checks nothing**: the root `tsconfig.json` has `"files": []`. Always pass `-p tsconfig.app.json`. `vite build` does not type check either.
- The HMR error overlay is disabled in `vite.config.ts`, so compile errors appear only in the terminal and browser console.

## Architecture

`src/pages/Index.tsx` is the whole site: `NeuralCanvas` followed by the section components. The canvas is `fixed`, `z-index: 0` and `pointer-events-none`, so every section must be `relative z-10` to sit above it. Any other address gets `public/404.html` from the host.

`pnpm build` ends with `scripts/prerender.js`, which renders the page into `dist/index.html`, so it can be read before (and without) JavaScript. `src/main.tsx` then hydrates it. So the first render must not touch `window` or `document`, nor differ between visits; do that in effects.

Links off the site use `ExternalLink`, with base URLs in `src/lib/links.ts`. `BehindSection` (`cvEntryId`) and the Sandbook card in `FeaturesSection`, whose repo is private, link to single entries on the CV site by element id; that site opens the entry named in the URL hash, so check the id exists there before adding or changing one.

In `AboutSection`, the brain figures are real and the Hyper-RAG figures are imagined. Each brain figure carries a `<Cite id=… />` to its paper in `src/lib/references.ts`, which `References` lists in a dropdown in the footer. Numbers follow the order of that array, so keep it in the order the page cites. Check that the paper states the figure before adding or changing one.

Entrance animations use framer-motion's `m` elements with `reveal(…)` from `src/lib/reveal.ts`. Import `m` from `framer-motion/m`, not `motion`, which works too but brings the whole library into the download.

The fonts live in `public/fonts` and hold Latin characters only; anything else falls back to a system font. A new font needs a `@font-face` in `src/index.css`, and a preload in `index.html` if the hero uses it. Browsers keep fonts for a year, so give a changed one a new name.

`index.html` also holds the link preview (`og:` tags). The preview image, `public/og-image.jpg`, is a picture of the hero, so make a new one if the hero changes a lot.

### Neural background

`src/components/NeuralCanvas.tsx` is only the glue: one `useEffect` that sizes the canvas, listens to `window`, and runs the frame loop. It reruns only when `layoutVersion` changes. The work is in three modules under `src/neural/`:

- **`connectome.ts`** grows the network as plain data: cells, neurites (polylines), and synapses. No drawing, no time.
- **`activity.ts`** decides which cell fires when. It works in seconds, so speed does not depend on the display's refresh rate.
- **`renderer.ts`** draws with WebGL 2. The network is uploaded once; each frame sends the time, four numbers per cell (`Activity.state`) and the boxes of the text on screen, and the shaders work out how lit every point is. If a shader fails, the error is logged and the page shows without a background.

What ties them together:

- **Every neurite point stores its `distance` from the firing soma.** The shader lights it at `distance / SIGNAL_SPEED` after the firing, and `activity.ts` wakes the next cell at the same moment. Change speeds only through `SIGNAL_SPEED`, or the light and the cause drift apart.
- **An `input` neurite is a second copy of the target's dendrite**, from the synapse to the soma, drawn only while a signal passes. It belongs to the source cell.
- **The tissue's drift depends on position, never on the cell** (`breathe` in the shader), so axons stay attached to the dendrites they touch.
- **Firing** starts spontaneously, from inputs adding up to 1, from the cursor resting near a cell, from a click, or from a pulse: any element can fire the cells around it with `onPointerEnter={pulseNeurons}` (`src/lib/neuralPulse.ts`).
- **Put `data-calm` on text that sits directly on the canvas.** The tissue sinks out of focus behind it, which keeps the words readable without dimming the rest. At most `MAX_CALM_AREAS` on screen at once. Cards have their own background and do not need it.
- **Reduced motion** stops everything on the page that slides or bounces (`MotionConfig` in `src/App.tsx`). In the tissue it stops the drift but keeps the signals and the slow swell of the embers. If the tissue looks still, check that system setting first.
- **Resizing** resizes the canvas at once, then grows a new network after a short delay if the width changed or the height changed by more than 25%. Smaller height changes are ignored on purpose: mobile browsers fire them while scrolling, as the address bar hides.

### Styling

The theme is dark only. Colors are HSL triples in `:root` in `src/index.css`, mapped to Tailwind names in `tailwind.config.ts`; a new color needs both. `index.css` also defines the custom utilities (`text-glow`, `text-glow-sm`, `box-glow`, `border-glow`, `gradient-neural`). The colors of the neural background are constants in the shaders in `src/neural/renderer.ts`, so theme changes do not reach it.

## Deployment

Every push to `main`, from here or from Lovable, goes live at https://www.spikemachines.ai within a minute. Wasmer builds it (app `axonempire/cognitive-canvas`), and the result shows next to the commit on GitHub.

Those deployments run as the Wasmer user who connected the repo. If they fail within a second, with an empty log and "by Unknown user", Wasmer has lost that user: in the app's Git settings, disconnect the repo and connect it again. Connecting it again without disconnecting first changes nothing.

`public/sws.toml` makes browsers check for a new version on every visit, except for fonts and built assets. `app.yaml` tells Wasmer's web server where to find it. A malformed file stops the server from starting, so try a change on the same server after `pnpm build`, then look at the headers with `curl -I http://localhost:8081`:

```sh
wasmer run wasmer/static-web-server@1.1.0 --net --volume "$PWD/dist:/opt/static_app" \
  --env SERVER_CONFIG_FILE=/opt/static_app/sws.toml -- --root=/opt/static_app --port=8081
```

## Testing

`src/neural/*.test.ts` cover how the network grows and how signals spread, with seeded randomness. `src/App.test.tsx` renders the page and checks its internal links and citations. `src/test/setup.ts` fills in what jsdom lacks (`matchMedia`, `IntersectionObserver`, `canvas.getContext`), so in tests nothing fades in and `NeuralCanvas` draws nothing. Check animations and the renderer in a browser.
