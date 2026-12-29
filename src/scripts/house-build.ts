/**
 * Plays the house in HouseBuild.astro from bare ground to lights on, the first time it is
 * seen, and marks the matching phase in the list below it. It waits while off screen and
 * can be paused or replayed. With reduced motion nothing runs and the finished house shows.
 */
import { gsap } from 'gsap';
import { BUILD_SPEED, HOUSE_DURATION, houseSteps } from '../data/house-build';
import { requireElement } from './dom';

/** Share of the scene that must be on screen before it plays. */
const VISIBLE_SHARE = 0.5;
/** Where the crane picks up its loads, and the height it carries them at. */
const PICKUP = { x: 800, y: 384 };
const CARRY_Y = 120;
/** Far enough that the longest machine is out of sight. */
const OFF_RIGHT = 1350;

const ENTRANCES: Record<string, gsap.TweenVars> = {
  rise: { scaleY: 0, transformOrigin: '50% 100%' },
  dig: { scaleY: 0, transformOrigin: '50% 0%', ease: 'power1.inOut' },
  pour: { scaleX: 0, transformOrigin: '100% 50%', ease: 'none' },
  sweep: { scaleX: 0, transformOrigin: '0% 50%', ease: 'power1.inOut' },
  drop: { y: -60, opacity: 0 },
  hang: { y: -26, opacity: 0 },
  slide: { x: 46, opacity: 0 },
  pop: { scale: 0, transformOrigin: '50% 50%', ease: 'back.out(2.2)' },
  fade: { opacity: 0, ease: 'none' },
};

const house = requireElement('[data-house]');
const part = (selector: string) => requireElement<SVGElement>(selector, house);
const parts = (selector: string) => [...house.querySelectorAll<SVGElement>(selector)];
const phaseItems = [...document.querySelectorAll('[data-house-phases] > li')];
const phaseTitles = phaseItems.map((item) => item.querySelector('h3')!.textContent.trim());

function addEntrance(timeline: gsap.core.Timeline, element: SVGElement) {
  const { build, until } = element.dataset;
  const at = Number(element.dataset.at);
  const duration = Number(element.dataset.for ?? 0.7);

  if (until && ENTRANCES[build!]?.opacity === undefined) timeline.set(element, { opacity: 1 }, at);
  if (build === 'draw') {
    const lines = element.matches('path') ? [element] : [...element.querySelectorAll('path')];
    for (const line of lines) line.setAttribute('pathLength', '1');
    timeline.set(lines, { visibility: 'hidden', strokeDasharray: '1 1' }, 0);
    // Round line caps would show as dots before the drawing starts.
    timeline.set(lines, { visibility: 'visible' }, at + 0.01);
    timeline.fromTo(
      lines,
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration, ease: 'power1.inOut' },
      at,
    );
  } else {
    const { ease = 'power2.out', transformOrigin = '50% 50%', ...hidden } = ENTRANCES[build!]!;
    // Written out in full, because parts with data-until start out transparent in the CSS.
    const shown = { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1 };
    const target = Object.fromEntries(
      Object.keys(hidden).map((key) => [key, shown[key as keyof typeof shown]]),
    );
    timeline.fromTo(
      element,
      { ...hidden, transformOrigin },
      { ...target, transformOrigin, duration, ease },
      at,
    );
  }
  if (until) timeline.to(element, { opacity: 0, duration: 0.6 }, Number(until));
}

/** Walks a person between two places, legs swinging. */
function walk(
  timeline: gsap.core.Timeline,
  id: string,
  { from, to, at, duration }: { from: number; to: number; at: number; duration: number },
) {
  const person = part(`[data-person="${id}"]`);
  timeline.fromTo(
    person,
    { x: from, opacity: 1 },
    { x: to, duration, ease: 'none', immediateRender: false },
    at,
  );
  const steps = Math.max(2, Math.round(duration / 0.28));
  const swing = duration / steps;
  person.querySelectorAll('[data-leg]').forEach((leg, index) => {
    const angle = index === 0 ? 24 : -24;
    timeline.fromTo(
      leg,
      { rotation: -angle, svgOrigin: '0 -24' },
      {
        rotation: angle,
        duration: swing,
        repeat: steps - 1,
        yoyo: true,
        ease: 'sine.inOut',
        immediateRender: false,
      },
      at,
    );
    timeline.to(leg, { rotation: 0, duration: 0.15 }, at + duration);
  });
}

/** Swings a person's arm, for hammering or waving a load in. */
function work(timeline: gsap.core.Timeline, id: string, at: number, duration: number) {
  timeline.fromTo(
    part(`[data-person="${id}"] [data-arm]`),
    { rotation: 0, svgOrigin: '2 -39' },
    {
      rotation: -95,
      duration: 0.25,
      repeat: Math.round(duration / 0.25),
      yoyo: true,
      ease: 'sine.inOut',
      immediateRender: false,
    },
    at,
  );
}

function drive(
  timeline: gsap.core.Timeline,
  name: string,
  { from, to, at, duration }: { from: number; to: number; at: number; duration: number },
) {
  const machine = part(`[data-machine="${name}"]`);
  timeline.fromTo(
    machine,
    { x: from, opacity: 1 },
    { x: to, duration, ease: 'power1.inOut', immediateRender: false },
    at,
  );
  const wheels = machine.querySelectorAll('[data-wheel]');
  if (wheels.length > 0) {
    timeline.to(
      wheels,
      {
        rotation: `+=${(to - from) * 5.7}`,
        transformOrigin: '50% 50%',
        duration,
        ease: 'power1.inOut',
      },
      at,
    );
  }
}

function addSurveyAndPlanning(timeline: gsap.core.Timeline) {
  walk(timeline, 'surveyor', { from: -30, to: 214, at: 0.05, duration: 1.6 });
  walk(timeline, 'assistant', { from: 300, to: 896, at: 0.05, duration: 2.4 });
  walk(timeline, 'surveyor', { from: 214, to: -40, at: 4.2, duration: 2 });
  walk(timeline, 'assistant', { from: 896, to: OFF_RIGHT, at: 4.2, duration: 2.2 });

  // The truck leaves its load where the crane and the carpenters will need it.
  const load = part('[data-load]');
  drive(timeline, 'flatbed', { from: OFF_RIGHT, to: 940, at: 9.6, duration: 1.6 });
  timeline.set(load, { opacity: 0 }, 11.6);
  for (const stack of parts('[data-stack]')) {
    timeline.set(stack, { opacity: 1 }, 11.6);
    timeline.from(stack, { y: -26, duration: 0.5, ease: 'bounce.out' }, 11.6);
    timeline.to(stack, { opacity: 0, duration: 0.6 }, Number(stack.dataset.until));
  }
  drive(timeline, 'flatbed', { from: 940, to: OFF_RIGHT, at: 12, duration: 1.4 });
}

function addGroundworks(timeline: gsap.core.Timeline) {
  // The digger backs away from its own hole, as on a real site: pool first, then house.
  const boom = part('[data-boom]');
  const stick = part('[data-stick]');
  drive(timeline, 'excavator', { from: OFF_RIGHT, to: 330, at: 12.6, duration: 1.6 });
  drive(timeline, 'excavator', { from: 330, to: 460, at: 14.9, duration: 0.3 });
  drive(timeline, 'excavator', { from: 460, to: 890, at: 15.2, duration: 2.3 });
  const dig = { duration: 0.3, repeat: 9, yoyo: true, ease: 'sine.inOut' };
  timeline.fromTo(boom, { rotation: 6, svgOrigin: '14 -34' }, { rotation: -42, ...dig }, 14.2);
  timeline.fromTo(stick, { rotation: 14, svgOrigin: '-30 -78' }, { rotation: -20, ...dig }, 14.2);
  drive(timeline, 'excavator', { from: 890, to: OFF_RIGHT, at: 17.6, duration: 1.4 });

  walk(timeline, 'foreman', { from: OFF_RIGHT, to: 1044, at: 17.8, duration: 1.4 });
  drive(timeline, 'mixer', { from: OFF_RIGHT, to: 882, at: 17.8, duration: 1.5 });
  const pour = part('[data-pour]');
  timeline.fromTo(
    part('[data-drum]'),
    { strokeDashoffset: 0 },
    { strokeDashoffset: 240, duration: 6, ease: 'none' },
    17.8,
  );
  for (const [start, end] of [
    [19.3, 20.7],
    [21.9, 23],
  ] as const) {
    timeline.to(pour, { opacity: 1, duration: 0.15 }, start);
    timeline.to(pour, { opacity: 0, duration: 0.15 }, end);
  }
  work(timeline, 'foreman', 19.4, 1.5);
  drive(timeline, 'mixer', { from: 882, to: OFF_RIGHT, at: 23.1, duration: 1.5 });
}

function addSteel(timeline: gsap.core.Timeline) {
  const hook = part('[data-hook]');
  const cable = part('[data-cable]');
  const reach = (y: number) => ({ attr: { d: `M0 91V${y}` } });
  timeline.set(hook, { x: PICKUP.x }, 0);

  for (const beam of parts('[data-lift]')) {
    const at = Number(beam.dataset.lift);
    const box = (beam as SVGGraphicsElement).getBBox();
    const center = box.x + box.width / 2;
    const away = { x: PICKUP.x - center, y: PICKUP.y - box.y };
    timeline.set(beam, { ...away, opacity: 0 }, 0);
    timeline.to(beam, { opacity: 1, duration: 0.2 }, at - 0.2);
    timeline.set(hook, { x: PICKUP.x }, at - 0.25);
    timeline.fromTo(cable, reach(CARRY_Y), { ...reach(PICKUP.y), duration: 0.25 }, at - 0.25);

    const up = { duration: 0.5, ease: 'power1.inOut' };
    timeline.to(beam, { y: CARRY_Y - box.y, ...up }, at);
    timeline.to(cable, { ...reach(CARRY_Y), ...up }, at);
    const across = { duration: 0.55, ease: 'sine.inOut' };
    timeline.to(beam, { x: 0, ...across }, at + 0.45);
    timeline.to(hook, { x: center, ...across }, at + 0.45);
    const down = { duration: 0.4, ease: 'power2.out' };
    timeline.to(beam, { y: 0, ...down }, at + 0.98);
    timeline.to(cable, { ...reach(box.y), ...down }, at + 0.98);
  }
  work(timeline, 'foreman', 24.6, 4.6);
  walk(timeline, 'foreman', { from: 1044, to: OFF_RIGHT, at: 30, duration: 1.4 });
}

function addFinishers(timeline: gsap.core.Timeline) {
  const deck = { ironworker: -118, carpenter: -162 };
  // One frames the ground floor and then the first floor, the other hangs siding on the scaffold.
  timeline.set(part('[data-person="ironworker"]'), { y: 0 }, 0);
  walk(timeline, 'ironworker', { from: OFF_RIGHT, to: 730, at: 28.6, duration: 2 });
  work(timeline, 'ironworker', 30.6, 5);
  timeline.set(part('[data-person="carpenter"]'), { y: deck.carpenter }, 0);
  walk(timeline, 'carpenter', { from: 344, to: 470, at: 33.4, duration: 2.8 });
  work(timeline, 'carpenter', 33.4, 2.8);
  timeline.to(part('[data-person="carpenter"]'), { opacity: 0, duration: 0.4 }, 36.5);
  walk(timeline, 'ironworker', { from: 730, to: OFF_RIGHT, at: 35.9, duration: 2 });
}

function addHandover(timeline: gsap.core.Timeline) {
  walk(timeline, 'inspector', { from: OFF_RIGHT, to: 350, at: 36.6, duration: 3 });
  // Then meets the owners at the door with the keys.
  walk(timeline, 'inspector', { from: 350, to: 838, at: 40.2, duration: 3 });
  walk(timeline, 'owner', { from: OFF_RIGHT, to: 872, at: 41.6, duration: 2.6 });
  walk(timeline, 'partner', { from: OFF_RIGHT + 22, to: 894, at: 41.6, duration: 2.6 });
  walk(timeline, 'child', { from: OFF_RIGHT + 40, to: 912, at: 41.6, duration: 2.6 });
}

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const phaseLabel = requireElement('[data-house-phase]', house);
  const stepLabel = requireElement('[data-house-step]', house);
  const toggle = requireElement<HTMLButtonElement>('[data-house-toggle]', house);
  const progress = requireElement('[data-house-progress]', house);
  let shownStep = -1;
  let isPausedByVisitor = false;

  const showTime = (time: number) => {
    progress.style.transform = `scaleX(${time / HOUSE_DURATION})`;
    const index = houseSteps.findLastIndex(({ at }) => time >= at);
    if (index === shownStep) return;
    shownStep = index;
    const { phase, label } = houseSteps[index]!;
    phaseLabel.textContent = `0${phase + 1} ${phaseTitles[phase]}`;
    stepLabel.textContent = label;
    timeline.timeScale(index === houseSteps.length - 1 ? 1 : BUILD_SPEED);
    phaseItems.forEach((item, position) => item.classList.toggle('is-upcoming', position > phase));
  };

  const timeline = gsap.timeline({
    paused: true,
    onUpdate: () => showTime(timeline.time()),
    onComplete: () => (toggle.textContent = 'Replay'),
  });
  timeline.set(parts('[data-person], [data-machine]'), { opacity: 0 }, 0);
  for (const element of parts('[data-build]')) addEntrance(timeline, element);
  addSurveyAndPlanning(timeline);
  addGroundworks(timeline);
  addSteel(timeline);
  addFinishers(timeline);
  addHandover(timeline);
  timeline.set(parts('[data-machine]'), { opacity: 0 }, HOUSE_DURATION);
  // Renders the bare site; a paused timeline has not applied its first frame yet.
  timeline.time(0.001).time(0);
  showTime(0);

  const onToggle = () => {
    if (timeline.progress() === 1) {
      isPausedByVisitor = false;
      timeline.restart();
    } else {
      isPausedByVisitor = !timeline.paused();
      timeline.paused(isPausedByVisitor);
    }
    toggle.textContent = isPausedByVisitor ? 'Play' : 'Pause';
  };
  toggle.addEventListener('click', onToggle);

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (isPausedByVisitor || timeline.progress() === 1) return;
      // Once started it only waits when it has left the screen completely.
      if (entry!.intersectionRatio >= VISIBLE_SHARE) timeline.play();
      else if (!entry!.isIntersecting) timeline.pause();
    },
    { threshold: [0, VISIBLE_SHARE] },
  );
  observer.observe(house);

  return () => {
    observer.disconnect();
    toggle.removeEventListener('click', onToggle);
    showTime(HOUSE_DURATION);
  };
});
