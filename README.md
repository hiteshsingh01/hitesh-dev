# hitesh@dev — portfolio

A single-page, terminal-inspired portfolio for **Hitesh Singh**, DevOps Engineer.

Built with Vite, React, TypeScript and Tailwind CSS. Everything is static — there is
no backend, analytics or tracking.

## Highlights

- Terminal window layout with section prompts and label/value rows
- 14px JetBrains Mono, self-hosted (400/500/700) with preloaded woff2 files
- Typed intro (finishes in 1.18s) and block cursor; both respect `prefers-reduced-motion`
- Project list fetched from the GitHub API at build time, with a static JSON fallback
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
├── public/
│   ├── favicon.svg
│   ├── fonts/OFL.txt
│   └── robots.txt
├── scripts/fetch-repos.mjs
├── src/
│   ├── assets/fonts/
│   ├── components/
│   │   ├── BlinkingCursor.tsx
│   │   ├── Projects.tsx
│   │   ├── TerminalSection.tsx
│   │   └── WhoAmI.tsx
│   ├── data/
│   │   ├── content.ts
│   │   ├── repos.fallback.json
│   │   ├── repos.generated.json
│   │   ├── repos.ts
│   │   └── types.ts
│   ├── hooks/useTypewriter.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

## Accessibility

- Semantic `header`, `nav`, `main`, `section`, `h1`/`h2`/`h3` and description lists
- Full text available to screen readers immediately, even while the intro types
- `prefers-reduced-motion` disables typing, blinking and smooth scrolling
- 2px accent focus rings on links; text contrast checked against the dark surfaces
- No images, icon fonts or third-party runtime requests

## Font license

JetBrains Mono is © The JetBrains Mono Project Authors and licensed under the
SIL Open Font License 1.1. The license text is included at
[`public/fonts/OFL.txt`](public/fonts/OFL.txt).

The written content and personal details are © 2026 Hitesh Singh.
