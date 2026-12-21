import { prefersReducedMotion, queryAll } from './dom';

/** Scrolls the page to a y offset. The motion layer swaps in Lenis when it runs. */
export type Scroller = (y: number) => void;
type MenuOpenHook = (links: HTMLElement[]) => void;

const SCROLLED_AT = 16;
const HIDE_AFTER = 240;
/** Ignore sub-pixel jitter (trackpads, Lenis easing tails) when reading scroll direction. */
const DIRECTION_SLACK = 2;
/** Small breathing room above a section's eyebrow when jumping to it. */
const SECTION_GAP = 8;
const SECTION_IDS = ['top', 'about', 'projects', 'experience', 'skills', 'contact'] as const;

let scroller: Scroller | null = null;
let onMenuOpen: MenuOpenHook | null = null;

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

function initAnchors(closeMenu: () => void): void {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest<HTMLElement>('[data-target]');
    const id = link?.getAttribute('data-target');
    if (!id) return;
    event.preventDefault();
    closeMenu();
    goTo(id);
    const url = id === 'top' ? location.pathname + location.search : `#${id}`;
    history.replaceState(null, '', url);
  });
}

/** Solid after a little scroll; hides on the way down, returns on the way up. */
function initScrollState(nav: HTMLElement, isMenuOpen: () => boolean): void {
  let lastY = window.scrollY;
  const onScroll = (): void => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > SCROLLED_AT);
    const down = y > lastY + DIRECTION_SLACK;
    const up = y < lastY - DIRECTION_SLACK;
    if (down && y > HIDE_AFTER && !isMenuOpen()) nav.classList.add('is-hidden');
    if (up || y < HIDE_AFTER) nav.classList.remove('is-hidden');
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  // A keyboard user tabbing into a hidden nav must be able to see where focus is.
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  onScroll();
}

/** Marks the nav link of the section crossing the middle band of the viewport. */
function initActiveLink(): void {
  const links = queryAll('.nav-link');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of links) {
          link.classList.toggle('is-active', link.getAttribute('data-target') === entry.target.id);
        }
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  for (const id of SECTION_IDS) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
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
  initScrollState(nav, mobileMenu.isOpen);
  initActiveLink();
  initAnchors(mobileMenu.close);
}
