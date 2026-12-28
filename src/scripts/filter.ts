/**
 * Filters a list by the buttons in a FilterBar. Items carry data-category; a list
 * whose items carry data-overview shows only those under "All".
 */
import { requireElement } from './dom';

const ALL = 'all';

document.querySelectorAll<HTMLElement>('[data-filter-target]').forEach((bar) => {
  const listId = bar.dataset.filterTarget!;
  const items = [...requireElement(`#${listId}`).children] as HTMLElement[];
  const count = document.querySelector(`[data-filter-count="${listId}"]`);
  const hasOverview = items.some((item) => 'overview' in item.dataset);

  bar.addEventListener('click', (event) => {
    const selected = (event.target as Element).closest('button');
    if (!selected) return;
    for (const button of bar.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const item of items) {
      const isShown =
        selected.value === ALL
          ? !hasOverview || 'overview' in item.dataset
          : item.dataset.category === selected.value;
      item.hidden = !isShown;
    }
    if (count) count.textContent = String(items.filter((item) => !item.hidden).length);
  });
});
