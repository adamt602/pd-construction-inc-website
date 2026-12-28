import { onScrollFrame, prefersReducedMotion } from './dom';

/** Distance in pixels a watermark travels while crossing the viewport. */
const TRAVEL = 90;
const TRAVEL_SMALL_SCREEN = 24;

const elements = document.querySelectorAll<HTMLElement>('[data-parallax]');

if (elements.length > 0 && !prefersReducedMotion()) {
  onScrollFrame(() => {
    const viewport = window.innerHeight;
    const travel = window.innerWidth < 900 ? TRAVEL_SMALL_SCREEN : TRAVEL;
    for (const element of elements) {
      // Measured on the parent, which the transform below does not move.
      const { top, height } = element.parentElement!.getBoundingClientRect();
      const elementTop = top + element.offsetTop - element.parentElement!.offsetTop;
      if (elementTop > viewport || top + height < 0) continue;
      const progress = (viewport - elementTop) / (viewport + element.offsetHeight);
      const shift = Math.min(1, Math.max(0, progress)) * travel;
      element.style.transform = `translateY(${-shift.toFixed(1)}px)`;
    }
  });
}
