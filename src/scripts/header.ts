import { onScrollFrame, requireElement } from './dom';

const COMPACT_AFTER = 40;

const header = requireElement('[data-header]');
const progress = requireElement('[data-scroll-progress]');

onScrollFrame(() => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${Math.min(1, window.scrollY / Math.max(1, scrollable))})`;
  header.classList.toggle('is-compact', window.scrollY > COMPACT_AFTER);
});

const menu = requireElement<HTMLDialogElement>('[data-menu]');
requireElement('[data-menu-open]').addEventListener('click', () => menu.showModal());
requireElement('[data-menu-close]').addEventListener('click', () => menu.close());
// Covers returning to this page through the back/forward cache.
window.addEventListener('pagehide', () => menu.close());
// The menu has no place on wide screens, e.g. after rotating a tablet.
window.matchMedia('(min-width: 900px)').addEventListener('change', () => menu.close());
