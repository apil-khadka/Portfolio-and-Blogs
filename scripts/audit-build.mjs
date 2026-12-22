import fs from 'node:fs';
import path from 'node:path';

const DIST = path.join(process.cwd(), 'dist');
const SITE_URL = 'https://awakesid.netlify.app';

const INDEXABLE_ROUTES = [
  {
    file: 'index.html',
    url: `${SITE_URL}/`,
    requiredSchemas: ['Person', 'WebSite', 'ProfilePage'],
    isProfile: true,
  },
  {
    file: 'project/index.html',
    url: `${SITE_URL}/project/`,
    requiredSchemas: ['Person', 'WebSite', 'CollectionPage', 'BreadcrumbList'],
  },
  {
    file: 'blog/index.html',
    url: `${SITE_URL}/blog/`,
    requiredSchemas: ['Person', 'WebSite', 'CollectionPage', 'BreadcrumbList'],
  },
  {
    file: 'blog/deskbot/index.html',
    url: `${SITE_URL}/blog/deskbot/`,
    requiredSchemas: ['Person', 'WebSite', 'WebPage', 'BlogPosting', 'BreadcrumbList', 'VideoObject'],
    isArticle: true,
  },
  {
    file: 'blog/buzzmidi/index.html',
    url: `${SITE_URL}/blog/buzzmidi/`,
    requiredSchemas: ['Person', 'WebSite', 'WebPage', 'BlogPosting', 'BreadcrumbList', 'VideoObject'],
    isArticle: true,
  },
  {
    file: 'blog/loranet/index.html',
    url: `${SITE_URL}/blog/loranet/`,
    requiredSchemas: ['Person', 'WebSite', 'WebPage', 'BlogPosting', 'BreadcrumbList'],
    isArticle: true,
  },
  {
    file: 'blog/chap1/index.html',
    url: `${SITE_URL}/blog/chap1/`,
    requiredSchemas: ['Person', 'WebSite', 'WebPage', 'BlogPosting', 'BreadcrumbList'],
    isArticle: true,
  },
];

const OG_FILES = [
  'og/default.png',
  'og/projects.png',
  'og/blog.png',
  'og/blog-deskbot.png',
  'og/blog-buzzmidi.png',
  'og/blog-loranet.png',
  'og/blog-chap1.png',
];

const REQUIRED_FILES = [
  ...INDEXABLE_ROUTES.map((r) => r.file),
  ...OG_FILES,
  '404.html',
  'sitemap.xml',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'robots.txt',
  'rss.xml',
  'llms.txt',
  'llms-full.txt',
  'manifest.webmanifest',
  'favicon.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'assets/Siddartha_Gupta_Resume.pdf',
  'esp_csi.pdf',
  'certificate_intern.pdf',
  'jssf.pdf',
  'roboline-dash.pdf',
  'videos/op.mp4',
  'videos/nosup.mp4',
  'videos/dandan.mp4',
];

const FORBIDDEN_PATTERNS = [
  '/.netlify/images',
  'notion.site',
  'stackedit.io',
  'blogger.googleusercontent.com',
  'youcrashall@gmail.com',
  '<center',
  'class="eyebrow"',
  "class='eyebrow'",
];

const ATTRIBUTION_META = 'Made by Nyxigale (https://nyxigale.com/)';
const ATTRIBUTION_COMMENT = '<!-- Made by Nyxigale (https://nyxigale.com/) -->';
const ATTRIBUTION_ROBOTS = '# Made by Nyxigale (https://nyxigale.com/)';

const PLACEHOLDER_ALTS = new Set([
  '',
  'something cool',
  'alt text',
  'enter image description here',
  'image',
]);

let failures = 0;

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failures += 1;
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function getAttr(tag, attr) {
  const m = tag.match(new RegExp(`\\b${attr}=(["'])(.*?)\\1`, 'i'));
  return m ? decodeEntities(m[2]) : null;
}

function getMetaContent(html, attrName, attrValue) {
  const tag = html.match(new RegExp(`<meta[^>]+${attrName}=["']${attrValue}["'][^>]*>`, 'i'))?.[0];
  return tag ? getAttr(tag, 'content') : null;
}

function checkFileExists(rel) {
  const p = path.join(DIST, rel);
  if (!fs.existsSync(p)) {
    fail(`Missing required build output: dist/${rel}`);
    return false;
  }
  return true;
}

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const pngSig = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== pngSig) {
    return null;
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function collectSchemaTypes(parsed) {
  const types = new Set();
  const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
  for (const node of nodes) {
    if (node && typeof node['@type'] === 'string') {
      types.add(node['@type']);
    }
  }
  return types;
}

function auditAttributionVisibility(rel, html) {
  const headMatch = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (!headMatch || !bodyMatch) {
    fail(`${rel}: missing <head> or <body> element for attribution audit`);
    return;
  }
  const headHtml = headMatch[1];
  const bodyHtml = bodyMatch[1];

  if (/nyxigale/i.test(bodyHtml)) {
    fail(`${rel}: visible or body-DOM "nyxigale" text/link found inside <body>`);
  }
  if (html.includes('article-credit') || html.includes('footer-credit')) {
    fail(`${rel}: forbidden visible credit class (article-credit/footer-credit) found`);
  }
  if (getMetaContent(headHtml, 'name', 'designer') !== ATTRIBUTION_META) {
    fail(`${rel}: missing or mismatched <meta name="designer"> attribution in <head>`);
  }
  if (!headHtml.includes(ATTRIBUTION_COMMENT)) {
    fail(`${rel}: missing HTML attribution comment in <head>`);
  }
}

console.log('=== Checking Required Build Artifacts & OG PNG Dimensions ===');
for (const rel of REQUIRED_FILES) {
  checkFileExists(rel);
}
for (const ogRel of OG_FILES) {
  const full = path.join(DIST, ogRel);
  if (!fs.existsSync(full)) continue;
  const dims = readPngDimensions(full);
  if (!dims || dims.width !== 1200 || dims.height !== 630) {
    fail(`${ogRel}: expected 1200x630 PNG, got ${dims ? `${dims.width}x${dims.height}` : 'invalid PNG'}`);
  }
}

console.log('\n=== Auditing Sitemap Consistency ===');
const sitemapXml = fs.readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf-8');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const SITEMAP_EXTRA_URLS = [`${SITE_URL}/llms.txt`];
const expectedUrls = [...INDEXABLE_ROUTES.map((r) => r.url), ...SITEMAP_EXTRA_URLS].sort();
if (JSON.stringify([...sitemapUrls].sort()) !== JSON.stringify(expectedUrls)) {
  fail(`Sitemap URLs mismatch.\nExpected: ${expectedUrls.join(', ')}\nActual:   ${sitemapUrls.join(', ')}`);
} else {
  console.log(
    `OK: sitemap-0.xml contains all ${sitemapUrls.length} expected URLs (7 HTML routes + llms.txt).`
  );
}
const rootSitemapXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf-8');
if (!rootSitemapXml.includes(`<loc>${SITE_URL}/sitemap-0.xml</loc>`)) {
  fail('sitemap.xml missing <loc> reference to sitemap-0.xml');
} else {
  console.log('OK: sitemap.xml points to sitemap-0.xml.');
}
const sitemapIndexXml = fs.readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf-8');
for (const [name, content] of [
  ['sitemap.xml', rootSitemapXml],
  ['sitemap-index.xml', sitemapIndexXml],
  ['sitemap-0.xml', sitemapXml],
]) {
  if (!content.includes(ATTRIBUTION_COMMENT)) {
    fail(`${name}: missing invisible XML attribution comment`);
  }
}
console.log('OK: sitemap.xml, sitemap-index.xml, and sitemap-0.xml include invisible attribution comment.');
const sitemapEntries = [...sitemapXml.matchAll(/<url><loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)];
if (sitemapEntries.length !== sitemapUrls.length) {
  fail(`sitemap-0.xml missing <lastmod> on some URLs (${sitemapEntries.length}/${sitemapUrls.length})`);
} else {
  for (const [, loc, lastmod] of sitemapEntries) {
    if (Number.isNaN(Date.parse(lastmod))) {
      fail(`sitemap-0.xml invalid <lastmod> for ${loc}: ${lastmod}`);
    }
    if (loc === `${SITE_URL}/blog/chap1/` && !lastmod.startsWith('2026-12-16')) {
      fail(`sitemap-0.xml expected chap1 lastmod 2026-12-16, got ${lastmod}`);
    }
  }
  console.log('OK: sitemap-0.xml has valid <lastmod> values anchored to content updatedAt.');
}

console.log('\n=== Auditing Non-Indexable Utility Pages ===');
for (const rel of ['404.html']) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf-8');
  if (!/name=["']robots["'][^>]*noindex/i.test(html)) {
    fail(`${rel} is missing robots noindex meta tag`);
  } else {
    console.log(`OK: ${rel} properly marked noindex`);
  }
  auditAttributionVisibility(rel, html);
}

console.log('\n=== Auditing Indexable Pages ===');
const seenTitles = new Set();
const seenDescriptions = new Set();

for (const route of INDEXABLE_ROUTES) {
  const html = fs.readFileSync(path.join(DIST, route.file), 'utf-8');
  console.log(`\nChecking ${route.url} (${route.file}, ${html.length} B):`);

  if (!/<html[^>]+lang=["']en["']/i.test(html)) {
    fail(`${route.file}: missing <html lang="en">`);
  }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) {
    fail(`${route.file}: missing <title>`);
  } else {
    const title = decodeEntities(titleMatch[1].trim());
    if (title.length > 72) fail(`${route.file}: <title> too long (${title.length} chars): ${title}`);
    if (seenTitles.has(title)) fail(`${route.file}: duplicate <title>: ${title}`);
    seenTitles.add(title);
    console.log(`  title (${title.length}c): ${title}`);
  }

  const desc = getMetaContent(html, 'name', 'description');
  if (!desc) {
    fail(`${route.file}: missing meta description`);
  } else {
    if (desc.length < 105 || desc.length > 160) {
      fail(`${route.file}: description length out of bounds (${desc.length} chars): ${desc}`);
    }
    if (seenDescriptions.has(desc)) fail(`${route.file}: duplicate description`);
    seenDescriptions.add(desc);
    console.log(`  desc (${desc.length}c): OK`);
  }

  const keywords = getMetaContent(html, 'name', 'keywords');
  if (keywords) {
    const kwList = keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean);
    if (new Set(kwList).size !== kwList.length) {
      fail(`${route.file}: duplicate case-insensitive meta keywords found: ${keywords}`);
    }
  }

  const canonTag = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0];
  const canon = canonTag ? getAttr(canonTag, 'href') : null;
  if (canon !== route.url) {
    fail(`${route.file}: canonical mismatch (got ${canon}, expected ${route.url})`);
  }

  if (!/<link[^>]+rel=["']sitemap["'][^>]*>/i.test(html)) {
    fail(`${route.file}: missing <link rel="sitemap">`);
  }
  if (!/<link[^>]+rel=["']author["'][^>]*>/i.test(html)) {
    fail(`${route.file}: missing <link rel="author">`);
  }
  if (!/<link[^>]+rel=["']me["'][^>]*>/i.test(html)) {
    fail(`${route.file}: missing <link rel="me">`);
  }

  const ogUrl = getMetaContent(html, 'property', 'og:url');
  if (ogUrl !== route.url) {
    fail(`${route.file}: og:url mismatch (got ${ogUrl}, expected ${route.url})`);
  }

  const ogImage = getMetaContent(html, 'property', 'og:image');
  if (!ogImage || !ogImage.startsWith(`${SITE_URL}/og/`)) {
    fail(`${route.file}: invalid og:image (${ogImage})`);
  } else {
    checkFileExists(ogImage.replace(`${SITE_URL}/`, ''));
  }

  if (getMetaContent(html, 'property', 'og:image:type') !== 'image/png') {
    fail(`${route.file}: missing og:image:type="image/png"`);
  }
  if (getMetaContent(html, 'property', 'og:image:secure_url') !== ogImage) {
    fail(`${route.file}: missing/mismatched og:image:secure_url`);
  }

  if (route.isArticle) {
    for (const tag of ['article:published_time', 'article:modified_time', 'og:updated_time']) {
      if (!getMetaContent(html, 'property', tag)) {
        fail(`${route.file}: missing ${tag}`);
      }
    }
  }

  if (route.isProfile) {
    for (const tag of ['profile:first_name', 'profile:last_name', 'profile:username']) {
      if (!getMetaContent(html, 'property', tag)) {
        fail(`${route.file}: missing ${tag}`);
      }
    }
  }

  for (const tw of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) {
    if (!getMetaContent(html, 'name', tw)) {
      fail(`${route.file}: missing meta name="${tw}"`);
    }
  }

  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1Matches.length !== 1) {
    fail(`${route.file}: expected 1 <h1>, found ${h1Matches.length}`);
  }

  const jsonLds = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLds.length === 0) {
    fail(`${route.file}: missing JSON-LD structured data`);
  }
  const foundTypes = new Set();
  jsonLds.forEach((m, idx) => {
    try {
      const parsed = JSON.parse(m[1]);
      for (const t of collectSchemaTypes(parsed)) {
        foundTypes.add(t);
      }
    } catch (err) {
      fail(`${route.file}: JSON-LD[${idx}] parse failed: ${err.message}`);
    }
  });
  for (const expectedType of route.requiredSchemas) {
    if (!foundTypes.has(expectedType)) {
      fail(`${route.file}: missing Schema.org @type "${expectedType}" in JSON-LD`);
    }
  }
  if (foundTypes.has('FAQPage')) {
    fail(`${route.file}: unexpected hidden FAQPage JSON-LD without visible FAQ section`);
  }
  console.log(`  JSON-LD @graph types (${foundTypes.size}): ${[...foundTypes].join(', ')}`);

  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  for (const img of imgs) {
    const src = getAttr(img, 'src');
    const alt = getAttr(img, 'alt');
    const w = getAttr(img, 'width');
    const h = getAttr(img, 'height');
    if (alt === null || PLACEHOLDER_ALTS.has(alt.trim().toLowerCase())) {
      fail(`${route.file}: bad/missing alt on image ${src}: ${JSON.stringify(alt)}`);
    }
    if (!w || !h) {
      fail(`${route.file}: missing width/height on image ${src}`);
    }
    if (src && src.startsWith('/')) {
      checkFileExists(src.slice(1));
    }
  }
  console.log(`  images verified: ${imgs.length}`);

  const videos = [...html.matchAll(/<video\b[\s\S]*?<\/video>/gi)].map((m) => m[0]);
  for (const vid of videos) {
    const poster = getAttr(vid, 'poster');
    if (!poster) {
      fail(`${route.file}: <video> missing poster attribute`);
    } else if (poster.startsWith('/')) {
      checkFileExists(poster.slice(1));
    }
    const sources = [...vid.matchAll(/<source\b[^>]*>/gi)].map((m) => getAttr(m[0], 'src'));
    for (const src of sources) {
      if (src && src.startsWith('/')) checkFileExists(src.slice(1));
    }
  }

  const anchors = [...html.matchAll(/<a\b[^>]*>/gi)].map((m) => m[0]);
  for (const a of anchors) {
    const href = getAttr(a, 'href');
    if (href === '') {
      fail(`${route.file}: found empty href="" anchor`);
    } else if (href && href.startsWith('/') && !href.startsWith('//')) {
      const pathOnly = href.split('#')[0].split('?')[0];
      if (pathOnly !== '/' && !/\.[a-z0-9]+$/i.test(pathOnly) && !pathOnly.endsWith('/')) {
        fail(`${route.file}: internal route link missing trailing slash: ${href}`);
      }
    }
  }

  for (const bad of FORBIDDEN_PATTERNS) {
    if (html.toLowerCase().includes(bad.toLowerCase())) {
      fail(`${route.file}: forbidden legacy string found: ${bad}`);
    }
  }

  auditAttributionVisibility(route.file, html);
}

console.log('\n=== Auditing RSS & GEO Endpoints ===');
const rssXml = fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf-8');
const rssItems = (rssXml.match(/<item>/g) || []).length;
if (rssItems < 4) fail(`rss.xml expected at least 4 items, found ${rssItems}`);
console.log(`OK: rss.xml has ${rssItems} items`);

const llmsTxt = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf-8');
const llmsFullTxt = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf-8');
if (!llmsTxt.includes('Siddartha Gupta') || !llmsTxt.includes('/blog/deskbot/')) {
  fail('llms.txt missing expected profile or article references');
}
for (const [name, content] of [
  ['rss.xml', rssXml],
  ['llms.txt', llmsTxt],
  ['llms-full.txt', llmsFullTxt],
]) {
  if (/nyxigale/i.test(content)) {
    fail(`${name}: unexpected visible "nyxigale" text found`);
  }
}
const robotsTxt = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf-8');
if (!robotsTxt.includes(ATTRIBUTION_ROBOTS)) {
  fail('robots.txt: missing invisible attribution comment');
} else {
  console.log('OK: robots.txt includes invisible attribution comment.');
}
console.log(`OK: llms.txt (${llmsTxt.length} B) and llms-full.txt (${fs.statSync(path.join(DIST, 'llms-full.txt')).size} B)`);

if (failures > 0) {
  console.error(`\nAUDIT FAILED with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nALL SEO, GEO, SCHEMA, MEDIA & ACCESSIBILITY AUDIT CHECKS PASSED!');
