/**
 * Filters a list by the buttons in a FilterBar. Items carry data-category; a list
 * whose items carry data-overview shows only those under "All". Items with a
 * data-flip-id glide to their new places.
 */
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, requireElement } from './dom';

gsap.registerPlugin(Flip, ScrollTrigger);

const ALL = 'all';

function applyFilter(items: HTMLElement[], value: string) {
  const hasOverview = items.some((item) => 'overview' in item.dataset);
  for (const item of items) {
    const isShown =
      value === ALL ? !hasOverview || 'overview' in item.dataset : item.dataset.category === value;
    item.hidden = !isShown;
  }
}

document.querySelectorAll<HTMLElement>('[data-filter-target]').forEach((bar) => {
  const items = [...requireElement(`#${bar.dataset.filterTarget}`).children] as HTMLElement[];
  const count = document.querySelector(`[data-filter-count="${bar.dataset.filterTarget}"]`);
  const canGlide = !prefersReducedMotion() && items.every((item) => item.dataset.flipId);

  const buttons = [...bar.querySelectorAll('button')];

  bar.addEventListener('click', (event) => {
    const selected = (event.target as Element).closest('button');
    if (!selected) return;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    bar.scrollTo({ left: selected.offsetLeft - bar.clientWidth / 2 + selected.offsetWidth / 2 });
    // Keeps the choice when sharing the address or coming back from a project.
    history.replaceState(
      history.state,
      '',
      selected.value === ALL ? location.pathname : `#${selected.value.toLowerCase()}`,
    );

    if (canGlide) {
      // Finish anything in flight so positions are measured at rest.
      gsap.killTweensOf(items);
      gsap.set(items, { clearProps: 'opacity,transform' });
      const state = Flip.getState(items);
      applyFilter(items, selected.value);
      Flip.from(state, {
        duration: 0.55,
        ease: 'power3.inOut',
        onEnter: (elements) =>
          gsap.fromTo(elements, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.15 }),
      });
    } else {
      applyFilter(items, selected.value);
    }
    if (count) count.textContent = String(items.filter((item) => !item.hidden).length);
    // The page height changed, so animations further down start elsewhere.
    ScrollTrigger.refresh();
  });

  // Links such as /projects/#residential open with that filter applied.
  const requested = buttons.find(({ value }) => `#${value.toLowerCase()}` === location.hash);
  if (requested) {
    requested.click();
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (visit?.type === 'navigate') bar.scrollIntoView({ behavior: 'instant' });
  }
});
