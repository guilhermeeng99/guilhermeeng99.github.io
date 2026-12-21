import type { APIRoute } from 'astro';
import { site } from '~/content/site';
import { readTokenColor } from '~/lib/theme';
import tokensCss from '~/styles/tokens.css?raw';

/**
 * Generated at build time (not a static file in public/) so the description, including the
 * years of experience, and the colors come from the same sources as the page.
 */
export const GET: APIRoute = () => {
  const manifest = {
    name: site.seo.title,
    short_name: site.seo.siteName,
    description: site.seo.description,
    start_url: '/',
    display: 'browser',
    background_color: readTokenColor(tokensCss, 'paper'),
    theme_color: readTokenColor(tokensCss, 'ink'),
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
};
