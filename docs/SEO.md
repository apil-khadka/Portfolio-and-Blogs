# SEO, Open Graph, JSON-LD & GEO Architecture

This document explains how search engine optimization (SEO), Open Graph social previews, linked Schema.org JSON-LD (`@graph`), and Generative Engine Optimization (GEO) work across `https://awakesid.netlify.app`.

---

## 1. Canonical URLs & Trailing-Slash Consistency

Astro is configured with `site: 'https://awakesid.netlify.app'`, `trailingSlash: 'always'`, and `build.format: 'directory'` in [astro.config.mjs](../astro.config.mjs).

- `canonicalUrl(path)` in [src/lib/site.ts](../src/lib/site.ts) appends a trailing slash to every page route while preserving file extensions on static assets (`.webp`, `.png`, `.mp4`, `.pdf`, `.xml`, `.txt`).
- Both [netlify.toml](../netlify.toml) and [docker/nginx.conf](../docker/nginx.conf) return `301` permanent redirects from `/projects` and `/projects/` to `/project/` and from legacy `/blog/*.html` paths to `/blog/<slug>/`.
- `/404/` is marked `noindex, follow` and excluded from `sitemap-0.xml`.

| Canonical Route | `og:type` | In `sitemap-0.xml` | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `profile` | Yes (`1.0`) | Minimal monochrome portfolio home, animated intro, social/resume links |
| `/project/` | `website` | Yes (`0.9`) | Scrollable minimal catalog of 9 robotics, firmware, and systems projects |
| `/blog/` | `website` | Yes (`0.9`) | Engineering writeups index & upcoming project note |
| `/blog/<slug>/` | `article` | Yes (`0.8`) | Individual technical build logs & deep-dive posts |

---

## 2. Open Graph & Twitter Metadata

All `<head>` tags are rendered by [src/components/BaseHead.astro](../src/components/BaseHead.astro):

- **Core Discovery**: `<link rel="canonical">`, `<link rel="author" href="https://awakesid.netlify.app/">`, `<link rel="me">` identity links (GitHub, LinkedIn), `<link rel="sitemap" href="/sitemap-index.xml">`, `<link rel="alternate" type="application/rss+xml">`, `<link rel="alternate" type="text/plain" title="LLMs Index" href="https://awakesid.netlify.app/llms.txt">`, `<link rel="manifest" href="/manifest.webmanifest">`.
- **Keywords & LCP**: `meta[name="keywords"]` is case-insensitively deduplicated. The lead cover image on `/blog/` and the first image inside each article render with `loading="eager" fetchpriority="high"` while below-the-fold images stay lazy.
- **Open Graph**: `og:site_name`, `og:locale`, `og:type`, `og:url`, `og:title`, `og:description`, `og:image`, `og:image:secure_url`, `og:image:type="image/png"`, `og:image:width="1200"`, `og:image:height="630"`, `og:image:alt`.
  - Homepage emits `profile:first_name`, `profile:last_name`, and `profile:username`.
  - Article pages also emit `article:published_time`, `article:modified_time`, `og:updated_time`, `article:author`, and `article:tag`.
- **Twitter Cards**: `summary_large_image` using standard `name="twitter:*"` attributes.

### Automated 1200×630 PNG OG Cards

[scripts/generate-og.mjs](../scripts/generate-og.mjs) runs automatically during `prebuild` (`npm run build`), rendering minimalist monochrome PNG cards into `public/og/` using `@resvg/resvg-js` and bundled TTF fonts in `scripts/fonts/`:

- Static page cards: `/og/default.png`, `/og/projects.png`, `/og/blog.png`
- Article cards: `/og/blog-<slug>.png` generated directly from each Markdown post's frontmatter in `src/content/blog/`.

---

## 3. Linked Schema.org `@graph` JSON-LD

[src/lib/schema.ts](../src/lib/schema.ts) constructs a single linked `@graph` JSON-LD payload per page serialized safely via [src/components/JsonLd.astro](../src/components/JsonLd.astro). All nodes cross-reference canonical `@id` anchors (`#person`, `#website`, `<pageUrl>#webpage`, `<pageUrl>#breadcrumb`).

| Route | `@graph` Types Included | Key Linked Properties |
| :--- | :--- | :--- |
| `/` (`getHomeGraph`) | `Person`, `WebSite`, `ProfilePage` | Portrait `ImageObject`, `givenName`/`familyName`, `nationality`, `alumniOf`, `worksFor`, `knowsAbout`, `award`, `sameAs` |
| `/project/` (`getProjectsGraph`) | `Person`, `WebSite`, `CollectionPage`, `ItemList`, `SoftwareSourceCode`, `BreadcrumbList` | Code repo URLs, `isRelatedTo` article links, tags, banner images |
| `/blog/` (`getBlogIndexGraph`) | `Person`, `WebSite`, `CollectionPage`, `ItemList`, `BlogPosting`, `BreadcrumbList` | Article summaries, dates, cover/OG images, author references |
| `/blog/<slug>/` (`getBlogPostGraph`) | `Person`, `WebSite`, `WebPage`, `BlogPosting`, `BreadcrumbList`, `VideoObject` (when embedded) | `datePublished`, `dateModified`, `isAccessibleForFree`, `about`, `mentions` repo, `wordCount`, `timeRequired` (`PTnM`), `SpeakableSpecification`, linked video metadata (hidden `FAQPage` JSON-LD removed to match visible UI) |

---

## 4. Machine-Readable & GEO Endpoints

- **`/sitemap.xml`, `/sitemap-index.xml` & `/sitemap-0.xml`**: Root `/sitemap.xml` ([src/pages/sitemap.xml.ts](../src/pages/sitemap.xml.ts)) and Astro's `/sitemap-index.xml` both reference `/sitemap-0.xml` (covering all 7 canonical HTML routes plus `/llms.txt` via `customPages`), with `<lastmod>` anchored to real content `updatedAt` dates from `src/content/blog/*.md`.
- **`/robots.txt`** ([src/pages/robots.txt.ts](../src/pages/robots.txt.ts)): Explicitly permits `Googlebot`, `Google-Extended`, `Bingbot`, `DuckDuckBot`, `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Applebot-Extended`, and `*`, pointing to `/sitemap-index.xml`.
- **`/rss.xml`** ([src/pages/rss.xml.ts](../src/pages/rss.xml.ts)): Valid RSS 2.0 feed with `<lastBuildDate>`, `<atom:link rel="self">`, `<media:content>` thumbnails, and categories.
- **`/llms.txt`** ([src/pages/llms.txt.ts](../src/pages/llms.txt.ts)): Concise AI-readable directory of Siddartha Gupta, projects, experience, honors, and article summaries (included in `sitemap-0.xml` and linked via `<link rel="alternate" type="text/plain">` in `<head>`).
- **`/llms-full.txt`** ([src/pages/llms-full.txt.ts](../src/pages/llms-full.txt.ts)): Full-corpus Markdown export of bio, project catalog, article TL;DRs, full prose, and FAQs.

---

## 5. Automated Build Verification

Run `npm run audit:seo` ([scripts/audit-build.mjs](../scripts/audit-build.mjs)) after every build. It fails non-zero if any of the following regress:

- Missing built HTML/XML/TXT/PNG/PDF/video files in `dist/`.
- Actual PNG header dimensions (`IHDR`) differing from `1200×630` on any `/og/*.png`.
- Mismatch between `dist/sitemap-0.xml` and expected canonical trailing-slash URLs.
- Missing or duplicate `<title>` / `<meta name="description">`, or wrong `<html lang="en">`.
- Missing OG / Twitter / `sitemap` / `author` tags, or invalid `JSON.parse()` on any `<script type="application/ld+json">`, or missing required `@graph` `@type`s.
- Missing `<h1>` or multiple `<h1>` elements on a page.
- Images lacking `width`, `height`, or descriptive `alt` text, or links without trailing slashes / empty `href=""`.
- Any forbidden legacy domains/markers (`/.netlify/images`, `notion.site`, `stackedit.io`, `blogger.googleusercontent.com`, `<center`, `class="eyebrow"`).
