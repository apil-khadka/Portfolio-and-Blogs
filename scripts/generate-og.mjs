import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { Resvg } from '@resvg/resvg-js';

const ROOT = process.cwd();
const BLOG_DIR = path.join(ROOT, 'src', 'content', 'blog');
const OG_DIR = path.join(ROOT, 'public', 'og');
const FONTS_DIR = path.join(ROOT, 'scripts', 'fonts');

const FONT_FILES = [
  path.join(FONTS_DIR, 'LibreFranklin-Regular.ttf'),
  path.join(FONTS_DIR, 'LibreFranklin-Bold.ttf'),
  path.join(FONTS_DIR, 'JetBrainsMono-Regular.ttf'),
];

const STATIC_CARDS = [
  {
    outFile: 'default.png',
    section: 'siddartha gupta / portfolio',
    title: 'Siddartha Gupta',
    subtitle: 'Building robots, ESP32/STM32 firmware, custom PCBs, and systems software.',
    footerLeft: 'awakesid — Lalitpur, Nepal',
    footerRight: 'robots, firmware, webapps',
  },
  {
    outFile: 'projects.png',
    section: 'siddartha gupta / projects',
    title: 'Engineering Systems & Prototypes',
    subtitle:
      'MARS multi-robot warehouse platform, Meshmerize micromouse, LoraNet, Buzz-MIDI, and CLI tools.',
    footerLeft: 'Siddartha Gupta (awakesid)',
    footerRight: '9 Featured Builds',
  },
  {
    outFile: 'blog.png',
    section: 'siddartha gupta / blog',
    title: 'Build Logs & Deep Dives',
    subtitle:
      'Notes on custom PCBs, binary MIDI parsers, off-grid LoRa links, and computer networks.',
    footerLeft: 'Siddartha Gupta (awakesid)',
    footerRight: 'Technical Writing',
  },
  {
    outFile: 'about.png',
    section: 'siddartha gupta / about & cv',
    title: 'Siddartha Gupta — Curriculum Vitae',
    subtitle:
      'Electronics, Communication & Information Engineer, Yarsa Tech Intern, Robotics Club WRC.',
    footerLeft: 'Tribhuvan University, IOE',
    footerRight: 'IIT TechFest & LOCUS Honors',
  },
  {
    outFile: 'sitemap.png',
    section: 'siddartha gupta / sitemap',
    title: 'Site Directory & Feeds',
    subtitle: 'All portfolio pages, build logs, XML sitemaps, RSS feed, and AI index files.',
    footerLeft: 'Siddartha Gupta (awakesid)',
    footerRight: 'Pages, Articles, Feeds',
  },
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxChars, maxLines) {
  const words = String(text).trim().split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (words.join(' ').length > lines.join(' ').length && last.length > 3) {
      lines[maxLines - 1] = `${last.slice(0, maxChars - 1).trimEnd()}…`;
    }
  }
  return lines;
}

/** Render a minimalist 1200x630 monochrome PNG Open Graph card via Resvg. */
function renderCard({ outFile, section, title, subtitle, footerLeft, footerRight }) {
  const titleLines = wrapLines(title, 30, 3);
  const subtitleLines = wrapLines(subtitle, 66, 3);

  const titleStartY = 220;
  const titleLineHeight = 62;
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="84" y="${titleStartY + idx * titleLineHeight}" fill="#f9f9f9" font-family="Libre Franklin" font-size="50" font-weight="800" letter-spacing="-1">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 18;
  const subtitleSvg = subtitleLines
    .map(
      (line, idx) =>
        `<text x="84" y="${subtitleStartY + idx * 34}" fill="#a8a8a8" font-family="Libre Franklin" font-size="24" font-weight="400">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#080808" />
  <rect x="36" y="36" width="1128" height="558" fill="none" stroke="#2c2c2c" stroke-width="2" />
  <line x1="84" y1="124" x2="1116" y2="124" stroke="#2c2c2c" stroke-width="1.5" />
  <line x1="84" y1="518" x2="1116" y2="518" stroke="#2c2c2c" stroke-width="1.5" />

  <text x="84" y="96" fill="#d4d4d4" font-family="JetBrains Mono" font-size="20">${escapeXml(section)}</text>
  <text x="1116" y="96" text-anchor="end" fill="#a8a8a8" font-family="JetBrains Mono" font-size="18">awakesid.netlify.app</text>

  ${titleSvg}
  ${subtitleSvg}

  <text x="84" y="558" fill="#d4d4d4" font-family="JetBrains Mono" font-size="18">${escapeXml(footerLeft)}</text>
  <text x="1116" y="558" text-anchor="end" fill="#8f8f8f" font-family="JetBrains Mono" font-size="18">${escapeXml(footerRight)}</text>
</svg>`;

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: {
      fontFiles: FONT_FILES,
      loadSystemFonts: false,
      defaultFontFamily: 'Libre Franklin',
    },
  });
  const png = resvg.render().asPng();
  fs.writeFileSync(path.join(OG_DIR, outFile), png);
  console.log(`Generated OG: public/og/${outFile} (${png.length} B)`);
}

function main() {
  fs.mkdirSync(OG_DIR, { recursive: true });

  for (const card of STATIC_CARDS) {
    renderCard(card);
  }

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf-8');
    const { data } = matter(raw);
    const category = data.category ? String(data.category).toLowerCase() : 'engineering note';
    const tags = Array.isArray(data.tags) ? data.tags.slice(0, 3).join(', ') : '';

    renderCard({
      outFile: `blog-${slug}.png`,
      section: `blog / ${category}`,
      title: data.title || slug,
      subtitle: data.description || '',
      footerLeft: 'Siddartha Gupta',
      footerRight: tags,
    });
  }
}

main();
