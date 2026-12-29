/** Cross-fades the homepage photographs, fetching each only shortly before it is shown. */
import { prefersReducedMotion, requireElement } from './dom';

const SLIDE_DURATION = 6000;

const container = requireElement('[data-hero-slides]');
const template = requireElement<HTMLTemplateElement>('[data-hero-later-slides]');
const waiting = [...template.content.querySelectorAll('img')];
const slides = [requireElement<HTMLImageElement>('img', container)];
let activeIndex = 0;

/** Moves the next photograph from the inert template into the page, which starts its download. */
function fetchNextSlide() {
  const next = waiting.shift();
  if (!next) return;
  // Stacks above earlier slides while staying hidden until activated.
  container.append(document.adoptNode(next));
  slides.push(next);
}

function showNextSlide() {
  const nextIndex = (activeIndex + 1) % slides.length;
  const next = slides[nextIndex];
  // On a slow connection keep the current photograph until the next one is ready.
  if (!next || nextIndex === activeIndex || !next.complete || next.naturalWidth === 0) return;
  slides[activeIndex]?.classList.remove('is-active');
  next.classList.add('is-active');
  activeIndex = nextIndex;
  fetchNextSlide();
}

function start() {
  fetchNextSlide();
  window.setInterval(() => {
    if (!document.hidden) showNextSlide();
  }, SLIDE_DURATION);
}

if (!prefersReducedMotion()) {
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
