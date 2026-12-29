/** Links scroll position on the process page to the sticky tracker and the rail. */
import { padIndex } from '../utils/format';
import { onScrollFrame, requireElement } from './dom';

/** Reading line, as a fraction of the viewport height, that decides the current phase. */
const READING_LINE = 0.44;

const tracker = requireElement('[data-phase-tracker]');
const list = requireElement('[data-phase-list]');
const phases = [...list.querySelectorAll<HTMLElement>('[data-phase]')];
const links = [...tracker.querySelectorAll('a')];
const number = requireElement('[data-phase-number]', tracker);
const name = requireElement('[data-phase-name]', tracker);
const percent = requireElement('[data-phase-percent]', tracker);

onScrollFrame(() => {
  const line = window.innerHeight * READING_LINE;
  const { top, height } = list.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, (line - top) / height));
  const current = phases.findLastIndex((phase) => phase.getBoundingClientRect().top <= line);

  for (const element of [tracker, list]) {
    element.style.setProperty('--progress', progress.toFixed(4));
  }
  percent.textContent = String(Math.round(progress * 100));
  // Before the first phase is reached the tracker already introduces it.
  const labelled = Math.max(0, current);
  number.textContent = padIndex(labelled + 1);
  name.textContent = requireElement('h2', phases[labelled]).textContent;

  phases.forEach((phase, index) => {
    phase.classList.toggle('is-reached', index <= current);
    phase.classList.toggle('is-current', index === current);
  });
  links.forEach((link, index) => {
    link.classList.toggle('is-done', index < current);
    if (index === current) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
});
