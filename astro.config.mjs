// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';

const mediaDimensions = JSON.parse(
  fs.readFileSync(new URL('./src/lib/image-dimensions.json', import.meta.url), 'utf8')
);

const blogDir = fileURLToPath(new URL('./src/content/blog', import.meta.url));
/** @type {Record<string, string>} */
const postLastMod = {};
let latestPostMs = 0;

for (const file of fs.readdirSync(blogDir).filter((f) => f.endsWith('.md'))) {
  const slug = file.replace(/\.md$/, '');
  const { data } = matter(fs.readFileSync(path.join(blogDir, file), 'utf8'));
  const dateVal = data.updatedAt ?? data.publishedAt;
  if (!dateVal) continue;
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) continue;
  const iso = parsed.toISOString();
  postLastMod[slug] = iso;
  if (parsed.getTime() > latestPostMs) {
    latestPostMs = parsed.getTime();
  }
}

const latestPostDate = latestPostMs > 0 ? new Date(latestPostMs).toISOString() : undefined;

/**
 * Rehype plugin that attaches true width/height attributes to local images
 * (both Markdown images and raw HTML <img> inside <figure>) and wraps tables.
 */
function rehypeEnhanceContent() {
  return (tree) => {
    let seenFirstImage = false;
    /** @param {any} node */
    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;

      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (!child) continue;

        if (child.type === 'raw' && typeof child.value === 'string' && /<img\b/i.test(child.value)) {
          child.value = child.value.replace(/<img\b([^>]*?)(\s*\/?)>/gi, (full, attrs, selfClose) => {
            const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
            if (!srcMatch) return full;
            const dims = mediaDimensions[srcMatch[1]];
            let nextAttrs = attrs;
            if (dims && !/\bwidth=/i.test(nextAttrs)) {
              nextAttrs += ` width="${dims.width}" height="${dims.height}"`;
            }
            const isFirst = !seenFirstImage;
            seenFirstImage = true;
            if (!/\bloading=/i.test(nextAttrs)) {
              nextAttrs += isFirst ? ' loading="eager"' : ' loading="lazy"';
            }
            if (isFirst && !/\bfetchpriority=/i.test(nextAttrs)) {
              nextAttrs += ' fetchpriority="high"';
            }
            if (!/\bdecoding=/i.test(nextAttrs)) {
              nextAttrs += ' decoding="async"';
            }
            return `<img${nextAttrs}${selfClose}>`;
          });
          continue;
        }

        if (child.type !== 'element') continue;

        if (child.tagName === 'img') {
          const src = child.properties?.src;
          if (typeof src === 'string' && mediaDimensions[src]) {
            child.properties.width = mediaDimensions[src].width;
            child.properties.height = mediaDimensions[src].height;
          }
          const isFirst = !seenFirstImage;
          seenFirstImage = true;
          child.properties.loading = child.properties.loading ?? (isFirst ? 'eager' : 'lazy');
          if (isFirst && !child.properties.fetchpriority) {
            child.properties.fetchpriority = 'high';
          }
          child.properties.decoding = child.properties.decoding ?? 'async';
        } else if (child.tagName === 'table') {
          node.children[i] = {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrap'] },
            children: [child],
          };
          continue;
        }

        walk(child);
      }
    };

    walk(tree);
  };
}

/** Inject invisible XML attribution comment into Astro-generated sitemap files. */
function sitemapAttributionComment() {
  const COMMENT = '<!-- Made by Nyxigale (https://nyxigale.com/) -->';
  return {
    name: 'sitemap-attribution-comment',
    hooks: {
      /** @param {{ dir: URL }} opts */
      'astro:build:done': ({ dir }) => {
        const outDir = fileURLToPath(dir);
        for (const filename of ['sitemap-index.xml', 'sitemap-0.xml']) {
          const filePath = path.join(outDir, filename);
          if (!fs.existsSync(filePath)) continue;
          const xml = fs.readFileSync(filePath, 'utf8');
          if (xml.includes(COMMENT)) continue;
          const updated = xml.replace(/^(<\?xml[^>]*\?>)/, `$1\n${COMMENT}\n`);
          fs.writeFileSync(filePath, updated, 'utf8');
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://awakesid.netlify.app',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  compressHTML: true,
  integrations: [
    sitemap({
      customPages: ['https://awakesid.netlify.app/llms.txt'],
      serialize(item) {
        if (item.url === 'https://awakesid.netlify.app/') {
          return { ...item, changefreq: 'weekly', priority: 1.0, ...(latestPostDate ? { lastmod: latestPostDate } : {}) };
        }
        if (item.url.endsWith('/project/') || item.url.endsWith('/blog/')) {
          return { ...item, changefreq: 'weekly', priority: 0.9, ...(latestPostDate ? { lastmod: latestPostDate } : {}) };
        }
        const postMatch = item.url.match(/\/blog\/([^/]+)\/$/);
        if (postMatch) {
          const lastmod = postLastMod[postMatch[1]] ?? latestPostDate;
          return { ...item, changefreq: 'monthly', priority: 0.8, ...(lastmod ? { lastmod } : {}) };
        }
        if (item.url.endsWith('/llms.txt')) {
          return { ...item, changefreq: 'monthly', priority: 0.5, ...(latestPostDate ? { lastmod: latestPostDate } : {}) };
        }
        return { ...item, changefreq: 'monthly', priority: 0.7, ...(latestPostDate ? { lastmod: latestPostDate } : {}) };
      },
    }),
    sitemapAttributionComment(),
  ],
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeEnhanceContent],
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      defaultColor: false,
      wrap: false,
    },
  },
  devToolbar: {
    enabled: false,
  },
});
