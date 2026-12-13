# NEXUS

The Intersection of Intelligence & Engineering

An engineering portfolio built with the Next.js App Router, TypeScript and React Three Fiber. This branch is for review. It contains technical work and credential titles only. Public project repository links remain available for checking the implementation.

## Run locally

Use Node 22.18+ or Node 24. The lockfile captures the installation made with legacy peer resolution.

```sh
npm ci --legacy-peer-deps
npm run dev
```

For a production preview, run `npm run build` and then `npm start`. Open http://127.0.0.1:3000. The build creates a static export in out and generates artwork locally using Sharp. There are no remote fonts, API keys, analytics or runtime database dependencies.

## Tour

- lib/profile.ts contains the five exhibitions, five archive projects, engineering milestones and credentials. Each exhibition links to the repository and relevant implementation file. Project metrics are scoped to the reported runs.
- lib/network.ts generates a deterministic set of points and connections. The lazy WebGL scene pauses offscreen. Reduced motion and devices without WebGL use a static render of the same geometry.
- components/Exhibition.tsx illustrates each system with four selectable stages. The drawings explain the code and do not represent live telemetry.
- components/Skills.tsx derives its graph and plain list from the same records. lib/answers.ts performs browser-only lookup. Questions never leave the device.
- scripts/assets.mjs generates the fallback and the social preview. Keep all private documents outside the public directory.

## Verification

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

The browser suite serves exported files in memory through Playwright request interception. It exercises the site at five viewport widths, including keyboard navigation, assistant retrieval, archive, timeline, case studies, WebGL controls when available and reduced motion. It also runs axe-core on the desktop and mobile page and dialog, checks fragment destinations and captures screenshots in test-results. External destinations are checked for URL syntax only. Cold starts or offline demos remain possible.

## Release

The Vercel configuration uses Next.js static export. After approval, set SITE_URL to the canonical HTTPS origin before building. Otherwise the project production URL supplied by Vercel is used, with a localhost fallback for development. Check the generated sitemap, social preview and robots file. No deployment or merge is part of this review.
