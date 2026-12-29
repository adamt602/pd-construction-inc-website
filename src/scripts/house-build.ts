/**
 * Builds the house in HouseBuild.astro as it scrolls into view, and marks the matching
 * phase in the list below it. Scrolling back takes it down again; the page itself is
 * never pinned. With reduced motion nothing runs and the finished house shows.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { requireElement } from './dom';

gsap.registerPlugin(ScrollTrigger);

/** When each phase starts on the `data-at` scale, and when the last one ends. */
const PHASE_STARTS = [0, 1, 2, 3, 6, 7];
const END = 8;

const ENTRANCES: Record<string, gsap.TweenVars> = {
  draw: { drawn: true },
  rise: { scaleY: 0, transformOrigin: '50% 100%' },
  grow: { scaleX: 0, transformOrigin: '0% 50%' },
  drop: { y: -90, opacity: 0 },
  crane: { x: -90, opacity: 0 },
  fade: { opacity: 0 },
};

const house = requireElement('[data-house]');
const captions = [...requireElement('[data-house-caption]', house).children];
const phases = [...document.querySelectorAll('[data-house-phases] > li')];

function addPart(timeline: gsap.core.Timeline, part: SVGElement) {
  const at = Number(part.dataset.at);
  const { until } = part.dataset;
  const { drawn, ...from } = ENTRANCES[part.dataset.build!]!;

  if (until) timeline.set(part, { opacity: 1 }, at);
  if (drawn) {
    const lines = part.matches('path') ? [part] : [...part.querySelectorAll('path')];
    for (const line of lines) line.setAttribute('pathLength', '1');
    timeline.fromTo(
      lines,
      { strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0 },
      { strokeDashoffset: 0, duration: 0.8, ease: 'power1.inOut' },
      at,
    );
    // Round line caps would show as dots before the drawing starts.
    timeline.to(lines, { opacity: 1, duration: 0.05 }, at);
  } else {
    timeline.from(part, { ...from, duration: 0.6, ease: 'power2.out' }, at);
  }
  if (until) timeline.to(part, { opacity: 0, duration: 0.4 }, Number(until));
}

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const showPhase = (time: number) => {
    const current = PHASE_STARTS.findLastIndex((start) => time >= start);
    captions.forEach((caption, index) => caption.classList.toggle('is-current', index === current));
    phases.forEach((phase, index) => phase.classList.toggle('is-upcoming', index > current));
  };

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: house,
      start: 'top 80%',
      end: 'center 58%',
      // Catches up over a second, so a quick flick of the wheel still shows the build.
      scrub: 1,
    },
    onUpdate: () => showPhase(timeline.time()),
  });
  for (const part of house.querySelectorAll<SVGElement>('[data-build]')) addPart(timeline, part);
  timeline.set({}, {}, END);
  showPhase(0);

  return () => showPhase(END);
});
