/** Fills the rail on the process page and marks each step as it is reached. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { requireElement } from './dom';

gsap.registerPlugin(ScrollTrigger);

/** The rail fills down to this height on the screen. */
const READING_LINE = '55%';

const list = requireElement('[data-phase-list]');

ScrollTrigger.create({
  trigger: list,
  start: `top ${READING_LINE}`,
  end: `bottom ${READING_LINE}`,
  onUpdate: ({ progress }) => list.style.setProperty('--progress', progress.toFixed(4)),
});

for (const phase of list.querySelectorAll<HTMLElement>('[data-phase]')) {
  ScrollTrigger.create({
    trigger: phase,
    start: `top ${READING_LINE}`,
    end: 'max',
    toggleClass: 'is-reached',
  });
}
