import type { NavSectionId, SectionId } from '~/content/types';
import { prefersReducedMotion, queryAll } from './dom';

/** Scrolls the page to a y offset. The motion layer swaps in Lenis when it runs. */
export type Scroller = (y: number) => void;
type MenuOpenHook = (links: HTMLElement[]) => void;

const SCROLLED_AT = 16;
/** Small breathing room above a section's title when jumping to it. */
const SECTION_GAP = 8;
/** Longer than any jump takes, so an old one is never resumed. */
const JUMP_MS = 2000;
/** Section id to the nav link it lights up: sections without a link use the one before them. */
const ACTIVE_LINK: Readonly<Record<'top' | SectionId, 'top' | NavSectionId>> = {
  top: 'top',
  about: 'about',
  projects: 'projects',
  recognition: 'projects',
  experience: 'experience',
  recommendations: 'experience',
  skills: 'skills',
  articles: 'skills',
  contact: 'contact',
};

let scroller: Scroller | null = null;
let onMenuOpen: MenuOpenHook | null = null;
/** The jump in progress, until the visitor scrolls or clicks something else. */
let jump: { id: string; startedAt: number } | null = null;

export function registerScroller(fn: Scroller): void {
  scroller = fn;
}

export function registerMenuOpenHook(fn: MenuOpenHook): void {
  onMenuOpen = fn;
}

function targetY(id: string, el: HTMLElement): number {
  if (id === 'top') return 0;
  const gap = id === 'contact' ? 0 : SECTION_GAP;
  return el.getBoundingClientRect().top + window.scrollY - gap;
}

/** Ids come from our own data-target attributes and go through getElementById, never a selector. */
function goTo(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const y = targetY(id, el);
  if (scroller) scroller(y);
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/**
 * Finishes a jump that was cut short. ScrollTrigger puts the page back where it was whenever it
 * measures the layout, which stops a scroll started before the motion layer was ready.
 */
export function resumeJump(): void {
  const resume = (): void => {
    if (!jump || performance.now() - jump.startedAt > JUMP_MS) return;
    goTo(jump.id);
  };
  // Two frames: Chrome drops a smooth scroll started in the same frame another one was stopped.
  requestAnimationFrame(() => requestAnimationFrame(resume));
}

/** The visitor's own input always wins over a jump. */
function initJumpCancel(): void {
  const cancel = (): void => {
    jump = null;
  };
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, cancel, { passive: true, capture: true });
  }
}

function initAnchors(closeMenu: () => void): void {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest<HTMLElement>('[data-target]');
    const id = link?.getAttribute('data-target');
    if (!id) return;
    closeMenu();
    // On other pages the sections live on the home page: let the link navigate there.
    if (!document.getElementById(id)) return;
    event.preventDefault();
    jump = { id, startedAt: performance.now() };
    goTo(id);
    const url = id === 'top' ? location.pathname + location.search : `#${id}`;
    history.replaceState(null, '', url);
  });
}

/**
 * Transparent over the hero, solid once the page scrolls. The nav stays pinned the whole time:
 * the owner wants the sections one click away from anywhere on the page.
 */
function initScrollState(nav: HTMLElement): void {
  const onScroll = (): void => {
    nav.classList.toggle('is-scrolled', window.scrollY > SCROLLED_AT);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/** Marks the nav link of the section crossing the middle band of the viewport. */
function initActiveLink(): void {
  const links = queryAll('.nav-link');
  const targets = new Map<Element, string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of links) {
          link.classList.toggle(
            'is-active',
            link.getAttribute('data-target') === targets.get(entry.target),
          );
        }
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  for (const [id, target] of Object.entries(ACTIVE_LINK)) {
    const section = document.getElementById(id);
    if (!section) continue;
    targets.set(section, target);
    observer.observe(section);
  }
}

interface MobileMenu {
  isOpen: () => boolean;
  close: () => void;
}

function initMobileMenu(button: HTMLElement, menu: HTMLElement): MobileMenu {
  const links = queryAll('a', menu);
  const isOpen = (): boolean => menu.classList.contains('is-open');
  const setOpen = (open: boolean): void => {
    menu.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => {
    setOpen(!isOpen());
    if (!isOpen()) return;
    links[0]?.focus();
    onMenuOpen?.(links);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    button.focus();
  });
  return { isOpen, close: () => setOpen(false) };
}

/** Nav behavior: scroll states, active link, mobile menu and in-page anchors. */
export function initNav(): void {
  const nav = document.getElementById('nav');
  const button = document.getElementById('menuBtn');
  const menu = document.getElementById('mobileMenu');
  if (!nav || !button || !menu) return;
  const mobileMenu = initMobileMenu(button, menu);
  initScrollState(nav);
  initActiveLink();
  initJumpCancel();
  initAnchors(mobileMenu.close);
}
