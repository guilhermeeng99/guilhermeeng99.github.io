// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// User site (username.github.io), so it is served from the root: no `base`.
export default defineConfig({
  site: 'https://guilhermeeng99.github.io',
  integrations: [sitemap()],
  // The Flutter site's only route besides the loading page was /home.
  redirects: { '/home': '/' },
});
