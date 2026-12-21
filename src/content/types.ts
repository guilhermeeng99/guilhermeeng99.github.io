import type { ImageMetadata } from 'astro';

/** Ids of the in-page sections; they double as the anchor targets (`#about`, ...). */
export type SectionId = 'about' | 'projects' | 'experience' | 'skills' | 'contact';

export interface NavItem {
  readonly id: SectionId;
  readonly label: string;
}

export interface Stat {
  /** Final value as displayed, suffix included (e.g. "12M+"); counters animate up to it. */
  readonly value: string;
  readonly label: string;
}

export interface Credential {
  readonly title: string;
  readonly subtitle: string;
  readonly url: string;
}

export interface ContactChannel {
  readonly kind: 'email' | 'github' | 'linkedin';
  readonly label: string;
  /** Human-readable value shown under the label. */
  readonly display: string;
  readonly url: string;
}

export interface Company {
  readonly name: string;
  readonly url: string;
}

export interface Award {
  readonly label: string;
  readonly url: string;
}

export interface Project {
  /** Stable slug: used for element ids and asserted by the content tests. */
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly details: string;
  readonly technologies: readonly string[];
  readonly image: ImageMetadata;
  readonly imageAlt: string;
  readonly featured: boolean;
  readonly metric?: string;
  readonly award?: Award;
  readonly company?: Company;
  /** Store page, repo or project site. */
  readonly downloadLink?: string;
  /** CSS object-position inside the uniform frame, when the default center crops badly. */
  readonly focus?: string;
  /** "contain" letterboxes images that must not be cropped. */
  readonly fit?: 'cover' | 'contain';
}

export interface Experience {
  readonly company: string;
  readonly title: string;
  readonly employmentType?: string;
  readonly period: string;
  readonly location: string;
  readonly points: readonly string[];
}

export interface Education {
  readonly school: string;
  readonly degree: string;
  readonly period: string;
  readonly location: string;
  readonly points: readonly string[];
}

export interface SkillCategory {
  readonly title: string;
  readonly icon: 'code' | 'layers' | 'terminal';
  readonly items: readonly string[];
}

export interface SectionHeader {
  readonly title: string;
  readonly subtitle: string;
}

/** Social preview image served from public/ (rendered once from an HTML template). */
export interface SeoImage {
  /** Site-root path; BaseLayout resolves it against Astro.site, since OG needs absolute URLs. */
  readonly path: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

/** Head metadata shared by every page (title, description, Open Graph, JSON-LD). */
export interface SeoContent {
  readonly title: string;
  readonly description: string;
  readonly siteName: string;
  /** Open Graph locale, e.g. "en_US". */
  readonly locale: string;
  readonly jobTitle: string;
  readonly image: SeoImage;
}

/** Shape of src/content/site.ts: every UI string outside the list-like content modules. */
export interface SiteContent {
  readonly owner: string;
  readonly seo: SeoContent;
  readonly a11y: {
    readonly skipToContent: string;
    readonly primaryNav: string;
    readonly mobileNav: string;
    readonly openMenu: string;
    readonly toggleTheme: string;
    readonly logoHome: string;
    readonly backToTop: string;
    readonly introduction: string;
    readonly scrollTo: (label: string) => string;
    readonly projectImageAlt: (name: string) => string;
    readonly portraitAlt: (name: string) => string;
  };
  /** "01 / About": section eyebrows are numbered by their position in the nav. */
  readonly eyebrow: (index: number, label: string) => string;
  readonly nav: { readonly items: readonly NavItem[]; readonly cta: string };
  readonly hero: {
    readonly nameLines: readonly [string, string];
    readonly role: string;
    readonly description: string;
    readonly explore: string;
    readonly contact: string;
    readonly photo: ImageMetadata;
  };
  readonly about: SectionHeader & {
    readonly bio: readonly string[];
    readonly stats: readonly Stat[];
    readonly credentials: readonly Credential[];
  };
  readonly projects: SectionHeader & {
    readonly details: string;
    readonly otherToggle: string;
    readonly viewOnStore: string;
    readonly downloads: string;
  };
  readonly resume: SectionHeader & {
    readonly experienceTitle: string;
    readonly educationTitle: string;
    readonly download: string;
    readonly url: string;
  };
  readonly skills: SectionHeader;
  readonly contact: {
    readonly title: string;
    readonly subtitle: string;
    readonly channels: readonly ContactChannel[];
    readonly footer: string;
  };
  readonly notFound: {
    readonly title: string;
    readonly code: string;
    readonly heading: string;
    readonly message: string;
    readonly home: string;
  };
}
