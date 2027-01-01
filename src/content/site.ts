import profilePhoto from '~/assets/images/profile.webp';
import { yearsOfExperience } from '~/lib/experience';
import type { SiteContent } from './types';

const owner = 'Guilherme Passos';
const email = 'guilhermeeng99@gmail.com';
const githubUrl = 'https://github.com/guilhermeeng99';
const linkedinUrl = 'https://linkedin.com/in/guigapassos';

/** Shared by the hero copy and the first stat (the i18n source linked them with @:app.total_downloads). */
const totalDownloads = '12M+';
const role = 'Senior Software Engineer';
/** First software job (VX Case, Feb 2018). Every "N+ years" on the site derives from this. */
const careerStart = { year: 2018, month: 2 } as const;
/** Read at build time by the two values below; the monthly scheduled rebuild keeps them current. */
const builtAt = new Date();
const yearsLabel = `${yearsOfExperience(careerStart, builtAt)}+`;
const copyright = `© ${builtAt.getFullYear()} ${owner}`;

const navItems = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

export const site = {
  owner,
  seo: {
    title: `${owner} - ${role}`,
    description: `${role} with ${yearsLabel} years building Flutter, mobile, and full-stack products. Apps and games I've built have reached ${totalDownloads} downloads worldwide.`,
    siteName: owner,
    locale: 'en_US',
    jobTitle: role,
    image: {
      path: '/og.png',
      width: 1200,
      height: 630,
      alt: `${owner}, ${role}. ${totalDownloads} downloads across apps and games.`,
    },
  },
  a11y: {
    skipToContent: 'Skip to content',
    primaryNav: 'Primary',
    mobileNav: 'Mobile',
    openMenu: 'Open menu',
    toggleTheme: 'Toggle dark mode',
    logoHome: `${owner}, back to top`,
    logoToHome: `${owner}, home page`,
    backToTop: 'Back to top',
    introduction: 'Introduction',
    scrollTo: (label) => `Scroll to ${label}`,
    projectImageAlt: (name) => `${name} app preview`,
    portraitAlt: (name) => `Portrait of ${name}`,
  },
  nav: { items: navItems, cta: 'Get In Touch' },
  hero: {
    nameLines: ['Guilherme', 'Passos'],
    role: 'Senior Software Engineer',
    description: `${role} with ${yearsLabel} years building Flutter, mobile, and full-stack products. Apps and games I've built have reached ${totalDownloads} downloads worldwide.`,
    explore: 'Explore Projects',
    contact: 'Get In Touch',
    photo: profilePhoto,
  },
  about: {
    title: 'About Me',
    subtitle: 'Building digital products that scale',
    bio: [
      `${role} with ${yearsLabel} years of software engineering experience, including more than seven years building mobile products as a co-founder at blu studios.`,
      "I build products end to end, from scalable architecture and implementation to launch and live operations. Products I've developed and maintained have reached 12M+ downloads worldwide, including titles with 5M+ downloads and Google Play recognition.",
      'My work spans Flutter and full-stack engineering, production performance, team leadership, and AI-enabled product experiences.',
    ],
    stats: [
      { value: totalDownloads, label: 'Downloads' },
      { value: yearsLabel, label: 'Years of Experience' },
      { value: '20+', label: 'Products Shipped' },
      { value: '14', label: 'Max Team Size Co-led' },
    ],
  },
  projects: {
    title: 'Featured Projects',
    subtitle: 'Real-world products across games and mobile apps',
    otherToggle: 'Other Projects',
    downloads: 'downloads',
    view: 'View project',
    pageTitle: (name) => `${name} | ${owner}`,
    back: 'Back to projects',
    pagerNav: 'Projects',
    previous: (name) => `Previous project: ${name}`,
    next: (name) => `Next project: ${name}`,
    more: 'More projects',
    scrollBack: 'Show previous projects',
    scrollForward: 'Show more projects',
    details: 'What I did',
    technologies: 'Technologies',
    award: 'Award',
    article: 'Article',
    links: {
      googlePlay: 'Google Play',
      appStore: 'App Store',
      website: 'Visit website',
      webGame: 'Play in browser',
      github: 'Source code',
      apk: 'Download APK',
      appMagic: 'Stats on AppMagic',
    },
  },
  credentials: [
    {
      title: 'Top 3% Talent',
      subtitle: 'Verified by Toptal',
      brand: 'toptal',
      url: 'https://talent.toptal.com/resume/developers/guilherme-passos',
      isProfile: true,
    },
    {
      title: 'Arc Certified Developer',
      subtitle: 'Verified by Arc.dev',
      brand: 'arc',
      url: 'https://arc.dev/@guilhermepassos744364',
      isProfile: true,
    },
    {
      title: 'IC5 Tech Lead',
      subtitle: 'Verified by Remotely',
      brand: 'remotely',
      url: 'https://platform.remotely.works/c/DSBPQUIRV54496UJB02Q9FGUO0',
      isProfile: true,
    },
    {
      // "Verified by" is the owner's wording for every badge. Andela's own label is "Andela Certified";
      // it uses "Andela Verified" for its staff.
      title: 'Andela Certified Engineer',
      subtitle: 'Verified by Andela',
      brand: 'andela',
      url: 'https://www.andela.com/for-talent',
      isProfile: false,
    },
    {
      // Owner's wording for the passed assessments and technical interview, not an official title.
      title: 'BairesDev Vetted Engineer',
      subtitle: 'Verified by BairesDev',
      brand: 'bairesdev',
      url: 'https://www.bairesdev.com/top-1-percent/',
      isProfile: false,
    },
  ],
  recognition: {
    title: 'Recognition',
    subtitle: 'Programs and awards received throughout my career',
    seeAll: 'See all recognition',
    url: '/recognition/',
    pageTitle: `Recognition | ${owner}`,
    pageDescription: `Google Play programs and awards received by ${owner} and Blu Studios, plus verifications from Toptal, Arc, Remotely, Andela and BairesDev.`,
    back: 'Back to home',
    contribution: 'My part',
    announcement: 'Read the announcement',
    credentialsTitle: 'Verifications',
    credentialsSubtitle: 'Talent platforms that have assessed my work',
  },
  resume: {
    title: 'Resume',
    subtitle: 'A summary of my professional experience and education',
    experienceTitle: 'Professional Experience',
    educationTitle: 'Education',
    download: 'Download Resume',
    url: '/resume.pdf',
  },
  recommendations: {
    title: 'Recommendations',
    subtitle: "What people I've worked with say",
    readAll: 'Read all on LinkedIn',
    url: 'https://www.linkedin.com/in/guigapassos/details/recommendations/',
  },
  skills: {
    title: 'Skills & Expertise',
    subtitle: 'Technologies and tools I use to bring ideas to life',
  },
  articles: {
    title: 'Articles',
    subtitle: 'Lessons from building and shipping real products',
    readingTime: (minutes) => `${minutes} min read`,
  },
  contact: {
    title: "Let's Work Together",
    subtitle:
      "Have a project in mind or want to discuss opportunities? I'm always open to new challenges and collaborations.",
    channels: [
      { kind: 'email', label: 'Email', display: email, url: `mailto:${email}` },
      { kind: 'github', label: 'GitHub', display: 'github.com/guilhermeeng99', url: githubUrl },
      {
        kind: 'linkedin',
        label: 'LinkedIn',
        display: 'linkedin.com/in/guigapassos',
        url: linkedinUrl,
      },
    ],
    footer: copyright,
  },
  assistant: {
    // Set to null, it removes the chat from the site. PUBLIC_ASSISTANT_URL points local work to
    // another service.
    endpoint:
      import.meta.env.PUBLIC_ASSISTANT_URL ??
      'https://portfolio-assistant.guilhermeeng99.workers.dev/',
    open: 'Ask the portfolio brain',
    close: 'Close chat',
    title: 'Ask the brain',
    status: {
      checking: 'Waking up...',
      online: 'Brain online',
      offline: 'Brain offline',
    },
    speakers: { visitor: 'You:', brain: 'Brain:' },
    greeting:
      "Hi! I'm the brain of this portfolio, an AI that keeps track of Guilherme's projects, experience and skills. Go ahead, pick my brain.",
    suggestionsLabel: 'Suggested questions',
    suggestions: [
      'What has Guilherme built with Flutter?',
      'Which projects won awards?',
      'What is his experience leading teams?',
    ],
    conversation: 'Conversation',
    inputLabel: 'Your question',
    placeholder: 'Ask me anything about his work',
    send: 'Send question',
    thinking: 'Thinking...',
    notice: 'AI answers can be wrong. Questions are processed by Cloudflare.',
    failure: "I'm offline right now. You can email Guilherme instead.",
    failureAction: 'Send an email',
    notes: [
      'Projects with AI features, and what runs them: Financo (Gemini on Vertex AI), Capy (OpenAI APIs), Movement Challenge App (Gemini), MIA (whisper.cpp, speech to text), Parrot (a local voice cloning model whose name the site does not give), Toolzy (whisper.cpp, speech to text).',
      'Harvest has no AI feature. AI only helped to build it.',
      'Contract, freelance and self-employed work is not permanent employment. His current work at 66degrees is a contract, not a permanent job.',
      'His first job as a developer was at VX Case. The earlier one, at TECALL, was in IT support.',
    ],
  },
  notFound: {
    title: `Page not found | ${owner}`,
    code: '404',
    heading: 'Page not found',
    message: 'The page you are looking for does not exist or has moved.',
    home: 'Back to home',
  },
} as const satisfies SiteContent;

/** Looks up a contact channel by kind (hero socials and contact cards share them). */
export function channel(kind: 'email' | 'github' | 'linkedin') {
  const found = site.contact.channels.find((c) => c.kind === kind);
  if (!found) throw new Error(`Missing contact channel: ${kind}`);
  return found;
}
