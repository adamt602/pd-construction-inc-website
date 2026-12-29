/** Counts figures up from zero when they scroll into view. The markup holds the final values. */
import { onceVisible, prefersReducedMotion } from './dom';

const DURATION = 850;
const STAGGER = 60;

function countUp(element: HTMLElement, delay: number) {
  const target = Number(element.textContent);
  const startedAt = performance.now() + delay;
  const tick = (now: number) => {
    const progress = Math.min(1, Math.max(0, (now - startedAt) / DURATION));
    const eased = 1 - (1 - progress) ** 2;
    element.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if (!prefersReducedMotion()) {
  document.querySelectorAll('[data-count-up-group]').forEach((group) => {
    onceVisible(group, () => {
      group
        .querySelectorAll<HTMLElement>('[data-count-up]')
        .forEach((element, index) => countUp(element, index * STAGGER));
    });
  });
}
