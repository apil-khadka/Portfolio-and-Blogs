import { SITE } from '../lib/site';

/** Serve /sitemap.xml pointing to the generated @astrojs/sitemap file. */
export function GET(): Response {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!-- Made by Nyxigale (https://nyxigale.com/) -->',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <sitemap>',
    `    <loc>${SITE.url}/sitemap-0.xml</loc>`,
    '  </sitemap>',
    '</sitemapindex>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
