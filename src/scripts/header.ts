import { requireElement } from './dom';

const header = requireElement('[data-header]');
const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const menu = requireElement<HTMLDialogElement>('[data-menu]');
requireElement('[data-menu-open]').addEventListener('click', () => menu.showModal());
requireElement('[data-menu-close]').addEventListener('click', () => menu.close());
// Covers returning to this page through the back/forward cache.
window.addEventListener('pagehide', () => menu.close());
// The menu has no place on wide screens, e.g. after rotating a tablet.
window.matchMedia('(min-width: 900px)').addEventListener('change', () => menu.close());
