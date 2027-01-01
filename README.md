# Spike Machines

My corner of the web, at [www.spikemachines.ai](https://www.spikemachines.ai): one page, drawn over a living network of neurons, where my interest in brains meets my work in AI, databases and distributed systems.

The network in the background is not a video. Each visit grows a new one, cell by cell: signals travel along the axons, wake the next neuron when enough of them arrive, and react to your cursor. It is drawn with plain WebGL 2, without a 3D library. The brain figures on the page are real, and each one cites its paper.

## Run it

```sh
npm install
npm run dev    # http://localhost:8080
npm test
npm run build  # outputs to dist/
```

It is built with React, TypeScript, Vite, Tailwind CSS and Framer Motion. Every push to `main` goes live on [Wasmer](https://wasmer.io).

## Find your way around

| Where | What |
| --- | --- |
| `src/components/` | The sections of the page |
| `src/neural/connectome.ts` | Grows the network |
| `src/neural/activity.ts` | Decides which neuron fires, and when |
| `src/neural/renderer.ts` | Draws it |
| `src/lib/references.ts` | The papers behind the figures |

[CLAUDE.md](CLAUDE.md) explains how it all fits together, for people as much as for AI assistants.

By [Francisco Perez-Sorrosal](https://fps-cv.wasmer.app).
