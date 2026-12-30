import type { ImageMetadata } from 'astro';

/** Sections with a nav link. */
export type NavSectionId = 'about' | 'projects' | 'experience' | 'skills' | 'contact';

/** Ids of the in-page sections; they double as the anchor targets (`#about`, ...). */
export type SectionId = NavSectionId | 'recognition' | 'recommendations' | 'articles';

export interface NavItem {
  readonly id: NavSectionId;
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
  /** Picks the platform's logo and its `--brand-*` colors. */
  readonly brand: 'toptal' | 'arc' | 'remotely' | 'andela' | 'bairesdev';
  readonly url: string;
  /**
   * True when `url` is the owner's own public profile, which is what JSON-LD `sameAs` may list.
   * False when the platform keeps profiles behind a login and the link only explains its vetting.
   */
  readonly isProfile: boolean;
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

/** A real award or program selection. Articles about a project are an `Article`, never this. */
export interface Award {
  /** Short name for the badge on the project card. */
  readonly label: string;
  /** Full name, shown in the Recognition section. */
  readonly title: string;
  readonly year: number;
  /** What was won, matching what the awarding page says. */
  readonly summary: string;
  /** Paragraphs for the Recognition page. Program facts match the official announcement. */
  readonly details: readonly string[];
  /** The owner's part in the awarded project. */
  readonly contribution: string;
  /** Art from the official announcement. */
  readonly image: ImageMetadata;
  readonly imageAlt: string;
  /** The official announcement. */
  readonly url: string;
}

export interface Article {
  /** Exactly as published. */
  readonly title: string;
  readonly summary: string;
  readonly url: string;
  /** Month and year, e.g. "Apr 2026". */
  readonly published: string;
  readonly readingMinutes: number;
  /** The card shows it at 16:9 and crops the rest, so nothing important at the edges. */
  readonly image: ImageMetadata;
  /** Project the article is about; its page then links to the article. */
  readonly projectId?: string;
}

export interface Recommendation {
  readonly name: string;
  /** LinkedIn profile. */
  readonly url: string;
  readonly photo: ImageMetadata;
  readonly role: string;
  /** How they worked with the owner, so readers can tell a manager from a peer. */
  readonly relationship: string;
  /** One continuous excerpt of the published recommendation, never reworded. */
  readonly quote: string;
}

export type ProjectLinkKind =
  | 'googlePlay'
  | 'appStore'
  | 'website'
  /** The game itself, playable in the browser on a games portal. */
  | 'webGame'
  | 'github'
  | 'apk'
  /** Third-party download estimates, for games that left the stores or never published numbers. */
  | 'appMagic';

export interface ProjectLink {
  readonly kind: ProjectLinkKind;
  readonly url: string;
}

export interface Project {
  /** Stable slug: used for element ids and asserted by the content tests. */
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** What the owner did, one point per item. Shown on the project's page. */
  readonly details: readonly string[];
  readonly technologies: readonly string[];
  readonly image: ImageMetadata;
  readonly imageAlt: string;
  readonly featured: boolean;
  readonly metric?: string;
  readonly award?: Award;
  readonly company?: Company;
  /** Shown on the project's page in this order; empty when nothing public is left. */
  readonly links: readonly ProjectLink[];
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
  readonly icon:
    | 'smartphone'
    | 'globe'
    | 'cpu'
    | 'monitor'
    | 'layers'
    | 'database'
    | 'check'
    | 'terminal';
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

/** Checking until the service answers for the first time. */
export type AssistantStatus = 'checking' | 'online' | 'offline';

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
    readonly logoToHome: string;
    readonly backToTop: string;
    readonly introduction: string;
    readonly scrollTo: (label: string) => string;
    readonly projectImageAlt: (name: string) => string;
    readonly portraitAlt: (name: string) => string;
  };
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
  };
  readonly projects: SectionHeader & {
    readonly otherToggle: string;
    readonly downloads: string;
    /** Says that a card opens: at its foot and in the label that follows the mouse. */
    readonly view: string;
    readonly pageTitle: (name: string) => string;
    readonly back: string;
    readonly pagerNav: string;
    readonly previous: (name: string) => string;
    readonly next: (name: string) => string;
    readonly more: string;
    readonly scrollBack: string;
    readonly scrollForward: string;
    readonly details: string;
    readonly technologies: string;
    readonly award: string;
    readonly article: string;
    readonly links: Readonly<Record<ProjectLinkKind, string>>;
  };
  /** Platform verifications, shown in About and on the Recognition page. */
  readonly credentials: readonly Credential[];
  readonly recognition: SectionHeader & {
    readonly seeAll: string;
    readonly url: string;
    readonly pageTitle: string;
    readonly pageDescription: string;
    readonly back: string;
    readonly contribution: string;
    readonly announcement: string;
    readonly credentialsTitle: string;
    readonly credentialsSubtitle: string;
  };
  readonly resume: SectionHeader & {
    readonly experienceTitle: string;
    readonly educationTitle: string;
    readonly download: string;
    readonly url: string;
  };
  readonly recommendations: SectionHeader & { readonly readAll: string; readonly url: string };
  readonly skills: SectionHeader;
  readonly articles: SectionHeader & { readonly readingTime: (minutes: number) => string };
  readonly contact: {
    readonly title: string;
    readonly subtitle: string;
    readonly channels: readonly ContactChannel[];
    readonly footer: string;
  };
  /** Chat about the portfolio, answered by a separate service (docs/specs/0012). */
  readonly assistant: {
    /** Address of the service. Null removes the chat from the whole site. */
    readonly endpoint: string | null;
    readonly open: string;
    readonly close: string;
    readonly title: string;
    /** Shown beside the dot at the top of the window. */
    readonly status: Readonly<Record<AssistantStatus, string>>;
    /** Who is speaking, read by screen readers before each message. */
    readonly speakers: { readonly visitor: string; readonly brain: string };
    readonly greeting: string;
    readonly suggestionsLabel: string;
    readonly suggestions: readonly string[];
    readonly conversation: string;
    readonly inputLabel: string;
    readonly placeholder: string;
    readonly send: string;
    readonly thinking: string;
    readonly notice: string;
    readonly failure: string;
    readonly failureAction: string;
    /** Never shown. Facts already on the site, said plainly because the model misread them. */
    readonly notes: readonly string[];
  };
  readonly notFound: {
    readonly title: string;
    readonly code: string;
    readonly heading: string;
    readonly message: string;
    readonly home: string;
  };
}
