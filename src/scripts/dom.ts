/** Small helpers shared by the client scripts. */

/** Finds an element that the markup guarantees to exist. */
export function requireElement<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs `update` now, then at most once per frame while the page scrolls or resizes. */
export function onScrollFrame(update: () => void): void {
  let isQueued = false;
  const schedule = () => {
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(() => {
      isQueued = false;
      update();
    });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  schedule();
}

/** Calls `callback` once, the first time `element` is meaningfully on screen. */
export function onceVisible(element: Element, callback: () => void): void {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      callback();
    },
    { rootMargin: '0px 0px -40px 0px' },
  );
  observer.observe(element);
}
