# Interactive engineering portfolio

Explore an engineering campus in nine chapters, or open `/#overview` for a single page with the same technical records. Both paths work with a keyboard. The review branch contains project evidence and omits personal documents, contact details and academic records.

## Run locally

Use Node 22.18+ or Node 24.

```sh
npm ci --legacy-peer-deps
npm run dev
```

For the production export, run `npm run build` and then `npm start`. Open http://127.0.0.1:3000. Next.js generates static output in out. The build uses Sharp for the social preview. It needs no database, remote font service, analytics or AI keys.

## Tour

Choose **Explore My World** to approach the lobby and walk through sliding glass doors. Selecting a campus destination also plays the skippable approach. Header links, chapter controls, direct routes and reduced motion bypass the walk. The campus also supports selecting a building, a labeled pin or a map location. Drag to orbit and scroll to zoom. Rotation, zoom, reset and motion controls are available alongside the map.

The header and bottom navigation move between chapters. Escape closes a menu or returns to campus. Inside a room, click its screen, select a progress marker, choose the upcoming item or use the previous and next buttons. Swipe horizontally over the scene on touch devices. Use left and right arrows with the room or its controller focused. A two-button remote sits on a small foreground desk in the lobby, workspace and academic hall. Scroll down to read the full chapter.

The first display shows a hint until a visitor changes exhibits. Visited locations and hint dismissal are stored for the current browser session. Open Map in the footer to inspect progress and jump to another destination. The room you are in is highlighted in blue, and green checks mark visited destinations. Sound is off by default. Enabling it creates local Web Audio effects for indoor ambience, doors, footsteps, interface interactions and rooftop wind. A remembered preference requires a new tour interaction after reload. If storage is unavailable, an in-memory flag lasts until the page reloads. The screen, remote and navigation component use the same active record. The reading view and controls also work without WebGL.

| Route | Space | Interaction |
| --- | --- | --- |
| `/#home` | Waterfront campus | Inspect eight destinations |
| `/#about` | Welcome lobby | Explore engineering interests |
| `/#projects` | Engineering exhibition | Filter ten projects, inspect five case studies and step through workflows |
| `/#skills` | Technology lab | Trace a skill to its project evidence |
| `/#experience` | Professional workspace | Examine contributions and source code |
| `/#education` | Academic hall | Connect study topics to projects |
| `/#certifications` | Credential gallery | Select a credential to inspect its issuer, date and topics |
| `/#hackathons` | Innovation arena | Distinguish finalist and participation records |
| `/#contact` | Rooftop lounge | Open the available links |

The overview supports direct routes such as `/#overview/projects`. **Ask about my work** searches local evidence. The queue, registration and routing exercises are illustrative. The MiniLedger screenshot comes from a local web build. Read the project records for benchmark scope and limitations.

## Implementation

Next.js App Router, TypeScript, React Three Fiber and Three.js render a static site. The campus uses an orthographic camera and the interiors use perspective cameras. The selected building sets the entrance position. Each room owns its scene, geometry, materials, display textures and reflections. Scenes load on demand and release GPU resources when closed. The render loop limits pixel density, caches static shadows and pauses room motion offscreen. Reduced motion skips camera travel. A map and readable chapter content remain available without WebGL.

- Edit technical records in `lib/profile.ts`, chapter routes in `lib/districts.ts` and exhibit mappings in `lib/exhibits.ts`.
- Campus geometry lives in `lib/architecture.ts`. Room geometry and display artwork live in `lib/interiors.ts`. The navigation and input handlers live in `components/ExhibitNavigation.tsx` and the 3D controller in `components/Remote.tsx`.
- Search rules live in `lib/answers.ts`. Keep private review data and documents outside the repository and public export.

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
