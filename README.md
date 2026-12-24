# Portfolio · NOVA career museum

Explore an engineering campus with eight destinations, or open `/#overview` for a single page with the same technical records. Both paths work with a keyboard. The public site contains project evidence and configured contact links. Personal documents and academic records stay private.

In Quick Overview, header links jump between sections of the same page. Search and filter the single list of ten projects here. Select a title for a focused view, then use **Back to overview** or Escape to return to the same list and filters. Every project links to GitHub. GoTask and MiniLedger also include hosted demos. Choose **Campus** to return to the 3D map.

## Creative concept and development record

The waterfront is a spatial index. A visitor can cross the glass threshold into an engineering gallery, inspect a physical model and follow it to source code. A recruiter can skip the walk and reach the same projects through Quick Overview. The guide and the building displays read from the same records.

**Before the challenge redesign** the portfolio contained the campus, tower approach, eight destinations, ten projects, interactive models and simulations, project filters, the skill graph, Quick Overview, configured contact links, keyboard access and a basic search dialog.

**Changes on the challenge development branch** include an Arctic Blue and Titanium material palette, matching pre-rendered campus views, revised entrance timing, the original procedural NOVA character, exhibit-aware search, a glass control with previous/next, a position slider and a next-item preview, and a subpath export for GitHub Pages. This is an enhancement to an existing project. Check the event's reuse rules and submission window before submitting it.

**AI-assisted development.** The portfolio owner supplied design direction, reference imagery, content and review feedback. Codex inspected the existing code, wrote the procedural model, adapted the cameras, materials and navigation, implemented retrieval, and used browser captures and automated checks to refine the result. The branch history separates this work from the earlier campus.

**How NOVA works.** Select the guide or the sparkle icon. Try “Which projects use Go?”, “AI/ML projects”, “Team projects” or “Live demos”. At an exhibit, try “Tech stack” or “Open GitHub”. The dialog uses local intent matching, project and skill associations and an inverse-document-frequency weighted keyword search. It retrieves recorded descriptions and links. It does not run a generative model, send questions to a service or require an API key. Only projects with a recorded demo expose that link. The hide preference lasts for the current tab session. Use the header icon to restore the guide.

## Run locally

Use Node 22.18+ or Node 24.

```sh
npm ci --legacy-peer-deps
npm run dev
```

For the production export, run `npm run build` and then `npm start`. Open http://127.0.0.1:3000. Next.js generates static output in out. The build uses Sharp for the social preview. It needs no database, remote font service, analytics or AI keys.

## Tour

Choose **Explore Museum** to approach the lobby and walk through sliding glass doors. Selecting a campus destination follows the same skippable approach. The camera frames the entrance before the matching glass doors open. Header links, the campus map, direct routes and reduced motion bypass the walk. The campus also supports selecting a building, a labeled pin or a map location. Drag to orbit and scroll to zoom. Open **View** for rotation, zoom and reset. The pause control stops motion. Cool daylight, titanium detailing and ice-blue glass carry through to the rooftop.

Scroll, swipe up or use the arrow keys to follow a continuous campus route. The welcome lobby leads directly to a hall with ten physical displays. Continue after the tenth project to reach the lab and the remaining destinations. Select an object or the next destination beneath the caption to advance. Open a label to inspect details in a full reading view, then return at the same exhibit. Escape closes the reading view or returns to campus.

Select the stop number for the map, sound and motion preferences. Blue indicates the current stop. Green checks mark locations visited this session. Sound is off by default. Enabling it creates local Web Audio effects for indoor ambience, doors, footsteps, interface interactions and rooftop wind. A remembered preference requires a new tour interaction after reload. If storage is unavailable, an in-memory flag lasts until the page reloads. The reading view and controls also work without WebGL.

| Route | Space | Interaction |
| --- | --- | --- |
| `/#home` | Waterfront campus | Inspect eight destinations |
| `/#about` | Welcome lobby | Explore engineering interests |
| `/#projects` | Engineering exhibition | Browse ten projects, inspect five case studies and step through workflows |
| `/#skills` | Technology lab | Trace a skill to its project evidence |
| `/#experience` | Professional workspace | Examine contributions and source code |
| `/#education` | University library | Connect study topics to projects |
| `/#certifications` | Achievement gallery | Select a credential to inspect its issuer, date and topics |
| `/#hackathons` | Innovation arena | Distinguish finalist and participation records |
| `/#contact` | Rooftop lounge | Open the available links |

The overview supports direct routes such as `/#overview/projects`. **Ask NOVA** searches local evidence. The queue, registration and routing exercises are illustrative. The MiniLedger screenshot comes from a local web build. Read the project records for benchmark scope and limitations.

## Implementation

Next.js App Router, TypeScript, React Three Fiber and Three.js render a static site. The campus uses an orthographic camera and the interiors use perspective cameras. The selected building sets the entrance position. Each room owns its scene, geometry, materials, display textures and reflections. Scenes load on demand and release GPU resources when closed. The render loop limits pixel density, caches static shadows and pauses room motion offscreen. Reduced motion skips camera travel. A map and readable chapter content remain available without WebGL.

- Edit technical records in `lib/profile.ts`, chapter routes in `lib/districts.ts` and exhibit mappings in `lib/exhibits.ts`.
- Campus geometry lives in `lib/architecture.ts`. Room geometry and display artwork live in `lib/interiors.ts`. The navigation and input handlers live in `components/ExhibitNavigation.tsx`.
- NOVA's joints and materials live in `components/Nova.tsx`. Search rules and ranking live in `lib/answers.ts` and `lib/guide.ts`. Keep private review data and documents outside the repository and public export.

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

The robot uses shared geometry and materials, a small transparent canvas with a capped pixel ratio, and demand rendering. It stops animating offscreen, behind a dialog and with reduced motion. The guide's text search remains accessible without WebGL. Rebuild the two first-paint WebP images after changing campus geometry or camera framing with `node scripts/posters.mjs` and inspect them before committing.

## Deployment

Set `NEXT_PUBLIC_DISPLAY_NAME`, `NEXT_PUBLIC_CONTACT_GITHUB`, `NEXT_PUBLIC_CONTACT_LINKEDIN`, `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_CONTACT_PHONE` in the production environment before building. These values appear in the public export. Use HTTPS profile URLs and an international phone number. Omitted fields stay hidden. Keep actual values out of version control.

To override the default, configure the canonical HTTPS origin through SITE_URL before building. VERCEL_PROJECT_PRODUCTION_URL provides the default on Vercel. Local development falls back to localhost. Review the social image, sitemap and robots file before release.

### GitHub Pages

The Vercel build keeps the default root path. For a project Pages build, set both variables in the shell used for the build and server. On PowerShell:

```powershell
$env:NEXT_PUBLIC_BASE_PATH = "/Portfolio"
$env:SITE_URL = "https://varunigabv2025.github.io/Portfolio"
npm run build
npm start
```

Open http://127.0.0.1:3000/Portfolio/ and run `node tests/pages.mjs` in another terminal after installing Playwright. Hash routes such as `/Portfolio/#overview/projects` work without a rewrite. Use a fresh shell for a root build. If testing with a local .env file, also supply the same variables to the test runner, e.g. `node --env-file=.env.local tests/browser.mjs` for the root export.

The workflow in `.github/workflows/pages.yml` publishes **only** on a push to the dedicated `publish/museum-pages` branch. The development branch is separate. When ready to publish:

1. In Settings → Pages, choose GitHub Actions. Allow the release branch in the github-pages environment.
2. Add the public name and GitHub and LinkedIn URLs as Actions variables using the exact names above. Optional email and phone values use Actions secrets with the same names. Any included value is readable by visitors in the final HTML or JavaScript, even when supplied through a secret.
3. After checking eligibility, push the reviewed commit to the release branch. The workflow validates the project, exports static assets, and deploys the artifact to https://varunigabv2025.github.io/Portfolio/. No merge to the Vercel production branch is needed.
