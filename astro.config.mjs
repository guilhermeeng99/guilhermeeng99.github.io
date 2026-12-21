// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

const fontDir = './src/assets/fonts';

// User site (username.github.io), so it is served from the root: no `base`.
export default defineConfig({
  site: 'https://guilhermeeng99.github.io',
  integrations: [sitemap()],
  // The Flutter site's only route besides the loading page was /home.
  redirects: { '/home': '/' },
  // Self-hosted Latin subsets (converted once from the Flutter TTFs). The Fonts API
  // emits the @font-face rules plus metric-matched fallbacks, which keeps CLS near zero.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Space Grotesk',
      cssVariable: '--font-space-grotesk',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          { src: [`${fontDir}/SpaceGrotesk-Variable.woff2`], weight: '300 700', style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-inter',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          { src: [`${fontDir}/Inter-Variable.woff2`], weight: '100 900', style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      fallbacks: ['ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
      options: {
        variants: [
          { src: [`${fontDir}/JetBrainsMono-Regular.woff2`], weight: 400, style: 'normal' },
        ],
      },
    },
  ],
});
