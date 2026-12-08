# hitesh@dev — portfolio

A modern, themeable portfolio for **Hitesh Singh**, DevOps Engineer.

Built with Vite, React, TypeScript and Tailwind CSS. Everything is static — there is
no backend, analytics, tracking or third-party runtime request.

## Highlights

- Sections: hero, about, expertise, skills, experience timeline, projects
  (featured case study with animated pipeline + live GitHub repos),
  certifications, testimonials, contact form and footer
- Light / dark / system theme with a persistent preference, no flash of the
  wrong theme on load (inline bootstrap in `index.html`) and cross-fade switching
- Design tokens per theme in `src/index.css`; AA text contrast in both themes
- Interactive Canvas 2D particle Linux penguin, theme-aware, with zero animation deps
- Scroll reveal, staggered hero entrance, card spotlight hover, scroll progress
  bar, back-to-top, accessible mobile menu; all motion respects
  `prefers-reduced-motion`
- Contact form that works on a static host (mailto fallback) or posts JSON to
  any form backend via `VITE_CONTACT_ENDPOINT`
- Project list fetched from the GitHub API at build time, with a static fallback
- Custom 404, `robots.txt`, `sitemap.xml`, Open Graph/Twitter cards, JSON-LD

## Editing content

All copy lives in [`src/data/content.ts`](src/data/content.ts): profile, about,
expertise, skills, experience, case studies, certifications and testimonials.

Entries marked `placeholder: true` are templates. They render in `npm run dev`
with a "placeholder · edit me" badge and are **removed from production builds**;
a section whose entries are all placeholders is hidden entirely (nav and section
numbering adjust automatically). Replace the text and delete the flag to publish.

Set `profile.resumeUrl` (e.g. `resume.pdf` in `public/`) to show a Résumé button.

### Contact form

Without configuration the form opens the visitor's mail app with the message
prefilled. To receive submissions directly, connect a backend via
`VITE_CONTACT_ENDPOINT`.

#### Google Apps Script (Google Sheet + CSV + email)

1. Create a Google Sheet and open **Extensions → Apps Script**.
2. Copy [`apps-script/Code.gs`](apps-script/Code.gs) into the script editor (replace the default code).
3. In Apps Script, open **Project Settings → Script properties** and add:
   - `NOTIFY_EMAIL` = the address that should receive new submissions.
4. Deploy: **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone** (or **Anyone with a Google account** if appropriate for your setup)
5. Copy the Web App URL (ends with `/exec`) and set it at build time:

```bash
VITE_CONTACT_ENDPOINT=https://script.google.com/macros/s/XXXX/exec npm run build
```

The backend validates input, appends a row to the `Submissions` sheet, rebuilds a single `portfolio-contacts.csv` file in Drive (overwritten each time, no duplicates), emails the CSV to `NOTIFY_EMAIL` with `replyTo` set to the sender, and returns JSON `{ok: true}`. If the notification email fails, the submission row is still kept and the error is logged.

For other JSON backends (Formspree, Getform, a serverless function...), set their endpoint URL the same way.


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

The build runs TypeScript validation, fetches the latest public repositories, writes
the static site to `dist/`, and generates `sitemap.xml` + `robots.txt`.

### Site URL

Canonical URLs, Open Graph URLs and the sitemap use one configurable base URL:

```bash
SITE_URL=https://example.com npm run build
```

The default is `https://hiteshsingh01.github.io/hitesh-dev`. You can also put it in a
local `.env` file (see `.env.example`) or a host environment variable. The GitHub
Pages workflow reads an optional repository variable named `SITE_URL`.

### Linux particle hero

`public/linuxlogo.png` is the 512×512 logo source. `src/components/LinuxParticles.tsx`
composites it over white, flood-fills the background from the image edges, and
samples ink + interior-white pixels on a 4px jittered grid. Background pixels never
emit particles. The component:

- scales the penguin's bounding box uniformly with 8% padding and centres it
- caps particles at 6000 desktop / 2500 mobile, dropping the dim `light` layer first
- runs a time-based intro (requestAnimationFrame + cubic-bezier easing) with per-particle delays
- uses a spring + damping loop, pointer repulsion and a radial click burst
- pauses when the tab is hidden or the slot is off-screen
- cleans up the animation frame, observers and pointer listeners on unmount
- accepts `src`, `color`, `repelRadius`, `invert` and `debug` props

Open `?debug=1` to draw the classification mask (background transparent, ink red,
interior white blue) and log the class counts and particle count.

### Project data

`scripts/fetch-repos.mjs` calls the GitHub REST API for
[`hiteshsingh01`](https://github.com/hiteshsingh01) during `predev` / `prebuild`
and writes `src/data/repos.generated.json`. The UI reads that file and falls back
to `src/data/repos.fallback.json` if the generated data is unavailable.

Unauthenticated GitHub API calls are rate-limited to 60 requests per hour. To use
a token locally or in CI:

```bash
GITHUB_TOKEN=your_token npm run build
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
`https://<user>.github.io/<repo>/` without changing configuration. Set the
repository variable `SITE_URL` if the deployed URL is not the default.

```bash
git add .
git commit -m "deploy portfolio"
git push origin main
```

### Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Vercel detects Vite. Keep the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Optionally set `SITE_URL` in Project → Settings → Environment Variables.

```bash
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production deploy
```

### Netlify

```bash
npm i -g netlify-cli
netlify deploy --build --prod
```

Use build command `npm run build` and publish directory `dist`. Set `SITE_URL` in
Site configuration → Environment variables.

### Cloudflare Pages

```bash
npm i -g wrangler
wrangler pages deploy dist --project-name hitesh-portfolio
```

Use build command `npm run build` and output directory `dist`. Set `SITE_URL` in
the Pages project environment variables.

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
├── apps-script/
│   └── Code.gs          # Google Apps Script contact backend
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon.svg
│   ├── fonts/
│   ├── linuxlogo.png
│   └── og-image.png
├── scripts/fetch-repos.mjs
├── src/
│   ├── 404.html
│   ├── assets/fonts/
│   ├── components/      # one file per section + Navbar, Footer, ThemeToggle, ui
│   ├── lib/             # theme store, DOM helpers
│   ├── data/
│   │   ├── content.ts
│   │   ├── repos.fallback.json
│   │   ├── repos.generated.json
│   │   ├── repos.ts
│   │   └── types.ts
│   ├── hooks/           # useActiveSection, useReveal, useReducedMotion
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

`src/404.html` is a template: the Vite `site-meta` plugin replaces `%SITE_URL%`
and emits `dist/404.html`. The build uses `appType: 'mpa'`, so `vite preview`
returns a real 404 for unknown paths instead of falling back to `index.html`.
Static hosts such as GitHub Pages, Netlify and Cloudflare Pages pick up
`404.html` automatically.

## Accessibility

- Semantic `header`, `nav`, `main`, `section`, `h1`/`h2`/`h3` and list landmarks
- Skip link, labelled sections and a visible active-section indicator
- 44px navigation and control targets; inline secondary links use expanded hit areas
- Visible 2px accent focus rings on links, buttons and interactive cards
- Decorative canvases are hidden from assistive technology; the Linux slot has an
  accessible label
- `prefers-reduced-motion` disables smooth scrolling, the blinking cursor, glow
  drift, reveal transitions, card movement and the particle intro
- Text contrast checked against the dark glass surfaces
- No icon fonts or third-party runtime requests; local assets are the Linux source
  image plus the favicon, Apple touch icon and Open Graph card

## Testing

The site was checked with Playwright in Chromium, Firefox and WebKit at 320, 375,
768, 1024, 1440 and 1920px, plus portrait/landscape pairs (320×480, 375×667,
667×375, 844×390, 1024×768, 1440×900, 1920×1080). There was no horizontal overflow,
no console/page error or warning and no tap target under 44px. The Linux hero
animates and responds to hover/click; under reduced motion the intro is disabled and the logo is shown assembled in
all three engines. Recreate the browser installs with:

```bash
npx playwright install --with-deps
npx playwright test
```

Lighthouse (mobile emulation, production `dist/` via `npm run preview`) scored
100 Performance, 100 Accessibility, 100 Best Practices and 100 SEO.

Manual checks worth doing before a release:

1. Load the hero and confirm the particle Linux penguin assembles.
2. Move the pointer across the Linux penguin and confirm particles repel then return.
3. Click/tap the Linux penguin and confirm the burst.
4. Toggle reduced motion and confirm a static, fully assembled Linux penguin that still responds to hover/click.
5. Tab through the page and confirm focus rings and the skip link.
6. Resize from 320px to 1920px and confirm no horizontal scroll.
7. Test the 404 page by opening a non-existent path.

## Font licenses

JetBrains Mono is © The JetBrains Mono Project Authors and licensed under the
SIL Open Font License 1.1. The license text is included at
[`public/fonts/OFL.txt`](public/fonts/OFL.txt).

Space Grotesk is © The Space Grotesk Project Authors and licensed under the SIL
Open Font License 1.1. The license text is included at
[`public/fonts/space-grotesk-OFL.txt`](public/fonts/space-grotesk-OFL.txt).

The Linux penguin mascot was created by Larry Ewing. The written content and personal
details are © 2026 Hitesh Singh.
