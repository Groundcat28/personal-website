# A Miniature World

An interactive low-poly 3D portfolio: six places in a small village, four seasons, day and night.
Built with Next.js, React Three Fiber, Drei, Tailwind and Framer Motion.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

## Edit your content

No 3D code needs to change.

| What | Where |
| --- | --- |
| Title, subtitle, contact card (email, links) | `src/content/site.ts` |
| Text for each location | `src/content/locations/*.ts` |
| Photos | put them in `public/images/…`, then set `src: "/images/…"` on the matching image |
| Custom 3D model for a building (optional) | export a GLB into `public/models/`, set `modelUrl` for that location in `src/lib/world/layout.ts` |

Every placeholder is marked `[Placeholder]` or `[…]`.

GLB guidelines: 1 unit = 1 m, front facing +Z, base at Y = 0, low-poly with flat colours.
Compress models before adding them, for example with `npx @gltf-transform/cli optimize in.glb out.glb`.

## Project layout

- `src/components/ui/`: the interface (header, season selector, day/night toggle, panel, footer).
- `src/components/world/`: the 3D scene.
  - `environment/`: terrain, water, lights, camera.
  - `buildings/`, `props/`, `nature/`: the models and scenery.
  - `seasons/`, `night/`: the seasonal and night systems.
- `src/lib/`: shared state (`store.ts`), world layout, terrain and season palettes, and the quality tiers (`quality.ts`).

## Deploy

The site is fully static, so any Next.js host works. The simplest option is Vercel:

1. Push this repository to GitHub.
2. Import it at vercel.com/new. The framework is detected automatically, so no settings are needed.
3. Optionally add your domain under Project → Settings → Domains.
