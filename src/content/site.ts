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
/** Computed at build time; the monthly scheduled rebuild in CI keeps it current. */
const yearsLabel = `${yearsOfExperience(careerStart, new Date())}+`;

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
    credentials: [
      {
        title: 'Top 3% Talent',
        subtitle: 'Verified by Toptal',
        url: 'https://talent.toptal.com/resume/developers/guilherme-passos',
      },
      {
        title: 'Arc Certified Developer',
        subtitle: 'Verified by Arc.dev',
        url: 'https://arc.dev/@guilhermepassos744364',
      },
    ],
  },
  projects: {
    title: 'Featured Projects',
    subtitle: 'Real-world products across games and mobile apps',
    details: 'What I did in this project',
    otherToggle: 'Other Projects',
    viewOnStore: 'View on Store',
    downloads: 'downloads',
  },
  resume: {
    title: 'Resume',
    subtitle: 'A summary of my professional experience and education',
    experienceTitle: 'Professional Experience',
    educationTitle: 'Education',
    download: 'Download Resume',
    url: '/resume.pdf',
  },
  skills: {
    title: 'Skills & Expertise',
    subtitle: 'Technologies and tools I use to bring ideas to life',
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
    footer: `© 2026 ${owner}`,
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
