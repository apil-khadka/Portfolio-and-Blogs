import { SITE } from '../lib/site';

/** Serve the static PWA Web App Manifest. */
export function GET(): Response {
  const manifest = {
    name: `${SITE.name} (${SITE.handle})`,
    short_name: SITE.handle,
    description: SITE.defaultDescription,
    start_url: '/',
    display: 'standalone',
    background_color: '#f9f9f9',
    theme_color: '#393535',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
    },
  });
}
