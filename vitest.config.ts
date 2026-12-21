/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Astro's Vite config gives the tests the same `~/` alias and image-import handling as the site.
export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});
