# hitesh@dev — portfolio

A full-width, glass-styled portfolio for **Hitesh Singh**, DevOps Engineer.

Built with Vite, React, TypeScript and Tailwind CSS. Everything is static — there is
no backend, analytics or tracking.

## Highlights

- Full-width glass layout with ambient accent glows and a masked dot grid
- Space Grotesk display type (300/500/700) paired with JetBrains Mono for UI and
  labels; both fonts are self-hosted and preloaded
- Two-column hero with single-line name, tagline, actions, credential badges,
  profile links and a scroll cue
- Dedicated About section with a statement, accented employer and three stat cards
- Focus, project, stack and contact sections with glass cards
- Featured Azure DevOps pipeline card inside the projects section
- Stack category filters using accessible `aria-pressed` pills
- Project list fetched from the GitHub API at build time, with a static JSON fallback
- Blender-generated DevOps infinity GLB with eight named stage nodes
- Interactive, lazily loaded 3D hero mark with an inline SVG fallback
- Responsive from 360px to 1440px, semantic landmarks, visible accent focus rings
- Static `dist/` output, deployable to GitHub Pages or Vercel

## Requirements

- Node.js 22 (see `.nvmrc`); Vite 8 requires Node 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

`predev` refreshes the project list from GitHub before the dev server starts. If
GitHub is unavailable, the build falls back to `src/data/repos.fallback.json`.

## Build

```bash
npm run build
npm run preview
```

The build runs TypeScript validation, fetches the latest public repositories, and
writes the static site to `dist/`.

### 3D logo

`make_infinity.py` generates the DevOps infinity mark and exports it to
`public/models/devops-infinity.glb`. The model is a 4-unit lemniscate tube in
`#33C482`, with a ±0.35 depth wave so the strands cross without touching. Eight
emissive spheres named `node_0`–`node_7` carry `stage` and `stage_index` extras
for plan, code, build, test, release, deploy, operate and monitor.

The hero renders the model with a lazily loaded Three.js canvas. An inline SVG
mark shows immediately, then the WebGL canvas loads when the hero nears the
viewport and the browser is idle. The mark spins slowly, follows pointer
movement with a subtle parallax tilt and pulses its eight nodes in sequence.
Browsers without WebGL, viewports below 768px and `prefers-reduced-motion` users
keep the fully static SVG fallback instead.

Blender 4.x is only needed to regenerate the asset; it is not required to build
the site.

```bash
mkdir -p public/models
blender --background --python make_infinity.py
# custom output: OUT=/some/path.glb blender --background --python make_infinity.py
```

### Project data

`scripts/fetch-repos.mjs` calls the GitHub REST API for
[`hiteshsingh01`](https://github.com/hiteshsingh01) during `predev` / `prebuild`
and writes `src/data/repos.generated.json`. The UI reads that file and falls back
to `src/data/repos.fallback.json` if the generated data is unavailable.

Unauthenticated GitHub API calls are rate-limited to 60 requests per hour. To use
a token locally or in CI:

```bash
GITHUB_TOKEN=ghp_xxx npm run build
```

The GitHub Pages workflow passes the repository's `GITHUB_TOKEN` automatically.
The token is only used for the API request and is never included in the client
bundle.

## Deploy

### GitHub Pages (included workflow)

1. Create a repository and push this project to `main`.
2. In **Settings → Pages**, set **Build and deployment → Source** to
   **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) builds and publishes
   `dist/` on every push to `main`.

The Vite `base` is `./`, so the site works at a project URL such as
`https://<user>.github.io/<repo>/` without changing configuration.

### Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Vercel detects Vite. Keep the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Deploy. No environment variables are required (adding `GITHUB_TOKEN` is
   optional and avoids API rate limits).

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check, fetch repos, build `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |
| `npm run fetch:repos` | Refresh `src/data/repos.generated.json` |

## Structure

```text
.
├── .github/workflows/deploy.yml
├── make_infinity.py
├── public/
│   ├── favicon.svg
│   ├── fonts/OFL.txt
│   ├── fonts/space-grotesk-OFL.txt
│   ├── models/
│   │   └── devops-infinity.glb
│   └── robots.txt
├── scripts/fetch-repos.mjs
├── src/
│   ├── assets/fonts/
│   ├── components/
│   │   ├── BlinkingCursor.tsx
│   │   ├── Hero.tsx
│   │   ├── HeroLogo.tsx
│   │   ├── Icons.tsx
│   │   ├── Projects.tsx
│   │   ├── SectionHeader.tsx
│   │   └── Stack.tsx
│   ├── data/
│   │   ├── content.ts
│   │   ├── repos.fallback.json
│   │   ├── repos.generated.json
│   │   ├── repos.ts
│   │   └── types.ts
│   ├── lib/
│   │   ├── heroLogo.ts
│   │   └── infinityMark.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

## Accessibility

- Semantic `header`, `nav`, `main`, `section`, `h1`/`h2`/`h3` and list landmarks
- About and section labels use real headings, with every section labelled by its heading
- The hero 3D mark has an inline SVG fallback and an accessible stage list
- Visible 2px accent focus rings on links, buttons, pills and inputs
- `prefers-reduced-motion` disables smooth scrolling, the blinking cursor, card
  hover movement and logo animation, and keeps the static SVG fallback
- Text contrast checked against the dark glass surfaces
- No images, icon fonts or third-party runtime requests

## Font licenses

JetBrains Mono is © The JetBrains Mono Project Authors and licensed under the
SIL Open Font License 1.1. The license text is included at
[`public/fonts/OFL.txt`](public/fonts/OFL.txt).

Space Grotesk is © The Space Grotesk Project Authors and licensed under the SIL
Open Font License 1.1. The license text is included at
[`public/fonts/space-grotesk-OFL.txt`](public/fonts/space-grotesk-OFL.txt).

The written content and personal details are © 2026 Hitesh Singh.
