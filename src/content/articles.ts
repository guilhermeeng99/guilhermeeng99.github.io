import antifragileImage from '~/assets/images/articles/antifragile.webp';
import capyImage from '~/assets/images/projects/capy_preview.webp';
import financoImage from '~/assets/images/projects/financo_preview.webp';
import harvestImage from '~/assets/images/projects/harvest_preview.webp';
import rabitImage from '~/assets/images/projects/rabit_preview.webp';
import type { Article } from './types';

/** Articles published on LinkedIn. Performance at scale leads, then newest first. */
export const articles: readonly Article[] = [
  {
    title: 'Scaling to 5M users taught me 5 hard lessons about Flutter performance',
    summary: 'What Rabit taught me about jank, rebuilds, memory leaks and low-end devices.',
    url: 'https://www.linkedin.com/pulse/scaling-5m-users-taught-me-5-hard-lessons-flutter-guilherme-passos-5osef/',
    published: 'Apr 2026',
    readingMinutes: 3,
    image: rabitImage,
    projectId: 'rabit',
  },
  {
    title: 'The Antifragile Software Engineer in the AI Era',
    summary: 'Five products I built with AI, and why engineering judgment matters more, not less.',
    url: 'https://www.linkedin.com/pulse/antifragile-software-engineer-ai-era-guilherme-passos-93q0f/',
    published: 'Jun 2026',
    readingMinutes: 2,
    image: antifragileImage,
  },
  {
    title: 'How I build side projects like production software',
    summary:
      'Clean Architecture, specs, a test harness and written conventions, applied to Financo.',
    url: 'https://www.linkedin.com/pulse/how-i-build-side-projects-like-production-software-guilherme-passos-abq9f/',
    published: 'May 2026',
    readingMinutes: 4,
    image: financoImage,
    projectId: 'financo',
  },
  {
    title: 'Adding AI to an app is easy. Making it useful is the hard part.',
    summary:
      'What it took to ship an AI journal: strict schemas, latency, failures and product fit.',
    url: 'https://www.linkedin.com/pulse/adding-ai-app-easy-making-useful-hard-part-guilherme-passos-kndgf/',
    published: 'Apr 2026',
    readingMinutes: 4,
    image: capyImage,
    projectId: 'capy',
  },
  {
    title: "I Built a Production-Ready App in 24 Hours Using AI. Here's What Actually Mattered.",
    summary: 'What AI handled while I built Harvest, and which decisions stayed mine.',
    url: 'https://www.linkedin.com/pulse/i-built-production-ready-app-24-hours-using-ai-heres-what-passos-e6fcf/',
    published: 'Apr 2026',
    readingMinutes: 5,
    image: harvestImage,
    projectId: 'harvest',
  },
];
