import { SITE } from '../lib/site';

const ALLOWED_AGENTS = [
  '*',
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'DuckDuckBot',
  'GPTBot',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Applebot-Extended',
];

/** Serve robots.txt allowing traditional search and AI citation crawlers. */
export function GET(): Response {
  const rules = ALLOWED_AGENTS.flatMap((agent) => [`User-agent: ${agent}`, 'Allow: /', '']);
  const body = [
    '# Traditional & AI Search Engine Access',
    '# Made by Nyxigale (https://nyxigale.com/)',
    ...rules,
    `Sitemap: ${SITE.url}/sitemap-index.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
