# Portfolio & Engineering Blog — Siddartha Gupta (`awakesid`)

Minimal monochrome portfolio and technical blog built with **Astro 7**, **Content Collections**, **Shiki** dual-theme syntax highlighting, automated **1200×630 Open Graph PNG** generation, linked **Schema.org `@graph` JSON-LD**, **GEO (`llms.txt` / `llms-full.txt`)**, and containerized static hosting via **Docker + Nginx** or **Netlify**.

## Architecture Overview

- **Framework**: Astro `7.5.2` static site (`output` directory format, `trailingSlash: 'always'`).
- **Content Pipeline**: Markdown blog posts in `src/content/blog/` validated by Zod in `src/content.config.ts`, enhanced at build time by `rehypeEnhanceContent()` in `astro.config.mjs` (injects exact `width`/`height` attributes from `src/lib/image-dimensions.json`, `loading="lazy"`, `decoding="async"`, and wraps tables for mobile horizontal scrolling).
- **UI & Responsiveness**: Pure CSS design tokens in `src/styles/global.css` and `src/styles/blog.css` with self-hosted `Space Grotesk Variable`, `IBM Plex Sans`, and `JetBrains Mono` (`@fontsource*`), light/dark mode persisted before first paint (`BaseHead.astro`), `44px` minimum interactive targets, and responsive layouts from `320px` mobile screens to desktop/wide grids.
- **SEO & GEO**: Linked `@graph` JSON-LD (`src/lib/schema.ts`), build-time OG cards (`scripts/generate-og.mjs`), RSS 2.0 (`src/pages/rss.xml.ts`), Sitemap (`@astrojs/sitemap`), `robots.txt`, `llms.txt`, and `llms-full.txt`. Detailed documentation lives in [docs/SEO.md](docs/SEO.md).

## Project Structure

```text
├── astro.config.mjs          # Astro 7 config, sitemap integration, Shiki & rehype plugin
├── netlify.toml              # Netlify build env, 301 redirects & cache/security headers
├── Dockerfile                # Multi-stage node:22-slim -> nginx:1.27-alpine image
├── docker-compose.yml        # Production web container (:4321) & optional dev profile (:4322)
├── docker/nginx.conf         # Nginx gzip, security headers, 301 redirects, /healthz
├── scripts/
│   ├── fonts/                # Bundled TTF fonts for deterministic OG card rendering
│   ├── generate-og.mjs       # Prebuild Resvg SVG -> 1200x630 PNG OG image generator
│   └── audit-build.mjs       # Automated post-build SEO, OG, schema, media & HTML audit
├── docs/
│   └── SEO.md                # Full SEO, Open Graph, JSON-LD @graph & GEO reference
├── public/
│   ├── images/               # Localized WebP images & video posters
│   ├── og/                   # Generated 1200x630 OG PNG cards (prebuild output)
│   ├── videos/               # Compact H.264 MP4 & VP9 WebM clips
│   └── assets/               # Downloadable resume PDF
└── src/
    ├── content.config.ts     # Astro 7 glob loader & Zod schema for blog posts
    ├── content/blog/         # Markdown posts (deskbot.md, buzzmidi.md, loranet.md, chap1.md)
    ├── components/           # BaseHead, JsonLd, Nav, Footer, SocialLinks, ProjectCard
    ├── layouts/              # BaseLayout, BlogLayout
    ├── lib/                  # site.ts, data.ts, blog.ts, media.ts, schema.ts, image-dimensions.json
    ├── pages/                # Astro pages + rss.xml.ts, robots.txt.ts, llms*.txt.ts, manifest
    └── styles/               # global.css, blog.css
```

## Local Development

Requires **Node.js `>= 22.23.4`** (pinned in `.nvmrc` and `netlify.toml`).

```bash
npm install
npm run dev         # Start local Astro dev server
```

### Build & Verification Commands

```bash
npm run build       # Runs prebuild (OG generation) + Astro static build into dist/
npm run check       # TypeScript strict check (tsc --noEmit)
npm run audit:seo   # Audits dist/ for canonicals, sitemap parity, JSON-LD @graph, OG PNGs, alts & dimensions
npm run preview     # Preview built dist/ locally via Astro
```

## Running with Docker

### Production Nginx Container

Builds the static site inside `node:22-slim` and serves `dist/` via `nginx:1.27-alpine` with gzip, `/healthz`, security headers, immutable asset caching, and `/project` → `/projects/` `301` redirects.

```bash
docker compose up -d --build
# Serving at http://localhost:4321 (override host port via PORT=8080 docker compose up -d)
```

Verify container health:

```bash
docker compose ps
curl -s http://localhost:4321/healthz
```

### Containerized Dev Server (Optional Profile)

```bash
docker compose --profile dev up
# Hot-reload dev server at http://localhost:4322 (override via DEV_PORT)
```

## Authoring Content

### Adding a Blog Post

1. Add optimized WebP assets under `public/images/blog/<slug>/` and record their pixel dimensions in `src/lib/image-dimensions.json`.
2. Create `src/content/blog/<slug>.md` matching the Zod schema in `src/content.config.ts`:
   - `title`, `seoTitle` (keep `<= 48` chars so `${seoTitle} | Siddartha Gupta` stays under SERP truncation), `description` (`120–160` chars)
   - `publishedAt`, `updatedAt` (`YYYY-MM-DD`)
   - `category`, `tags`
   - `coverImage`, `coverAlt`, `ogImage` (`/og/blog-<slug>.png`)
   - `githubRepo` (optional URL)
   - `tldr` (2+ bullet takeaways) and `faqs` (2+ `{ question, answer }` items)
3. Run `npm run build && npm run check && npm run audit:seo`. `prebuild` automatically generates `public/og/blog-<slug>.png`, and Astro updates `sitemap-0.xml`, `rss.xml`, `llms.txt`, and `llms-full.txt`.

### Adding a Project

Add a `createProject({...})` entry in `src/lib/data.ts`. Pixel dimensions (`width` and `height`) are resolved automatically from `src/lib/image-dimensions.json` via `src/lib/media.ts`.

## Deployment (Netlify)

`netlify.toml` configures Node `22.23.4`, `npm run build` publishing `dist/`, permanent `301` redirects for legacy `/project` paths, security headers, 1-year `immutable` caching for hashed/media assets, and explicit MIME types for `/rss.xml` and `/llms*.txt`.
