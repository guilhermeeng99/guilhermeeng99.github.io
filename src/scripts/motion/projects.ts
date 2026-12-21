import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { queryAll } from '../dom';
import { registerHeightTween, registerOthersOpenHook } from '../expanders';
import { initChips } from './reveals';
import { EASE, required } from './shared';

/** Featured cards only; the "Other Projects" cards animate when that list opens. */
const FEATURED = '#projects > .wrap > .pgrid .project';

function mediaParts(card: HTMLElement): { media: HTMLElement; img: HTMLElement } {
  const media = required<HTMLElement>('.media', card);
  return { media, img: required<HTMLElement>('img', media) };
}

/** A slow drift of the image inside its frame while the card crosses the viewport. */
function parallax(media: HTMLElement, img: HTMLElement): void {
  // Letterboxed (contain) images have no overscan to move into.
  if (media.classList.contains('contain')) return;
  gsap.fromTo(
    img,
    { yPercent: -3 },
    {
      yPercent: 3,
      ease: 'none',
      scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  );
}

/** Card rises, the image is uncovered by a curtain and settles from a zoom. */
function revealCard(card: HTMLElement): void {
  const { media, img } = mediaParts(card);
  const trigger = () => ({ trigger: card, start: 'top 88%', once: true });
  gsap.to(card, { y: 0, opacity: 1, duration: 1.1, ease: EASE, scrollTrigger: trigger() });
  gsap.fromTo(
    media,
    { clipPath: 'inset(0% 0% 100% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.3,
      ease: 'expo.inOut',
      delay: 0.1,
      scrollTrigger: trigger(),
    },
  );
  gsap.from(img, {
    scale: 1.2,
    duration: 1.8,
    ease: 'expo.out',
    delay: 0.15,
    scrollTrigger: trigger(),
  });
  parallax(media, img);
  initChips(card);
}

/** The first time "Other Projects" opens, its cards cascade in (rows of up to six). */
function revealOthersOnce(): void {
  let done = false;
  registerOthersOpenHook(() => {
    if (done) return;
    done = true;
    queryAll('#others .project').forEach((card, i) => {
      gsap.fromTo(
        card,
        { y: 56, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: EASE, delay: 0.25 + (i % 6) * 0.07 },
      );
      const { media, img } = mediaParts(card);
      parallax(media, img);
    });
  });
}

/** Expanders tween their height, then trigger positions below them are re-measured. */
function tweenExpanderHeights(): void {
  registerHeightTween((panel, fromHeight, open) => {
    gsap.fromTo(
      panel,
      { height: fromHeight, overflow: 'hidden' },
      {
        height: open ? panel.scrollHeight : 0,
        duration: open ? 0.75 : 0.6,
        ease: 'power3.inOut',
        overwrite: true,
        onComplete: () => {
          gsap.set(panel, { clearProps: 'height,overflow' });
          ScrollTrigger.refresh();
        },
      },
    );
  });
}

export function initProjects(): void {
  queryAll(FEATURED).forEach(revealCard);
  revealOthersOnce();
  tweenExpanderHeights();
  gsap.fromTo(
    '.others-cta',
    { opacity: 0, y: 20 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: EASE,
      scrollTrigger: { trigger: '.others-cta', start: 'top 95%', once: true },
    },
  );
}
