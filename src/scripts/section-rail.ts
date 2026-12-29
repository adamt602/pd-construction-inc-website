import { onScrollFrame, requireElement } from './dom';

/** A section counts as current once its top passes this far below the viewport's edge. */
const ACTIVATION_OFFSET = 140;

const links = requireElement('[data-section-rail]').querySelectorAll('a');
const sections = [...document.querySelectorAll('[data-rail-section]')];

onScrollFrame(() => {
  const current = sections.findLast(
    (section) => section.getBoundingClientRect().top <= ACTIVATION_OFFSET,
  );
  const hash = `#${(current ?? sections[0])?.id}`;
  for (const link of links) {
    if (link.hash === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
});
