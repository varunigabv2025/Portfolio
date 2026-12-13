# Interactive engineering portfolio

Explore a miniature waterfront city or open the recruiter overview at `/#overview`. Both views use the same engineering records. This branch contains a review edition with no personal résumé, contact information or academic records. Project links lead to public repositories and demos.

## Run locally

Use Node 22.18+ or Node 24.

```sh
npm ci --legacy-peer-deps
npm run dev
```

For the production export, run `npm run build` and then `npm start`. Open http://127.0.0.1:3000. Next.js generates static output in out. The build uses Sharp for the social preview. It needs no database, remote font service, analytics or AI keys.

## Explore

- Click a landmark, choose a labeled pin or navigate using the district menu. Drag to orbit, scroll to zoom, or use the rotation, zoom and reset buttons. Escape returns from a district. The mini-map supports direct travel and indicates the current location.
- The AI lab explains search and model evaluation. The tower steps through a bounded Go worker pool. The application hub includes a screenshot of the local MiniLedger web build and a competition registration example. The mobility centre illustrates a route comparison and the two-class vision baseline.
- The campus, professional centre, achievement gallery and communication centre cover learning, experience, credentials and sharing. Personal information appears only when supplied separately in a private review.
- Quick Overview includes a skill graph and a plain skills list. The Ask me panel uses local evidence lookup. Unsupported questions return no fabricated answer.
- Keyboard users can tab through buttons and navigate every district through the menu. Reduced motion disables camera easing and packet motion. A 2D map provides equivalent navigation when WebGL is unavailable.

## Implementation

The app uses the Next.js App Router, TypeScript, Three.js and React Three Fiber. lib/architecture.ts generates the geometry, seeded window textures and instanced materials. components/Scene.tsx projects building labels, animates the orthographic camera and resolves pointer selections. The city module loads on demand. The renderer shares geometry, caches the directional shadow map, caps pixel density, reduces geometry on mobile and releases GPU resources on unmount.

The animated links correspond to shared API patterns, FastAPI and vision evidence. Model results are scoped to their stated evaluation. The queue, registration and routing exercises are illustrative. They do not submit jobs, create registrations or provide real navigation.

Update project records in lib/profile.ts, district associations in lib/districts.ts and retrieval rules in lib/answers.ts. Keep private documents outside public and outside version control. Static exports are public by design.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm install --no-save --package-lock=false --legacy-peer-deps playwright@1.62.1
npx playwright install chromium
npm run test:browser
npm run format
```

Playwright serves the export through browser request interception. It checks viewport widths of 360, 390, 768, 1024 and 1440 pixels, interactions, quick access, fallback navigation and local destinations. It records first contentful paint in this test environment and runs axe-core on desktop and mobile. PNG captures go to test-results. External URLs are checked for syntax only.

## Deployment

No deployment is part of this review. After approval, configure the canonical HTTPS origin through SITE_URL before building. VERCEL_PROJECT_PRODUCTION_URL provides the default on Vercel. Local development falls back to localhost. Review the social image, sitemap and robots file before release.
