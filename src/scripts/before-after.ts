/** Before/after comparison: follows the scroll position until dragged or moved with the keyboard. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, requireElement } from './dom';

gsap.registerPlugin(ScrollTrigger);

const MIN = 2;
const MAX = 98;
/** How much of the "before" photograph shows when the comparison enters and leaves the screen. */
const SCROLL_RANGE = { from: 88, to: 12 };
/** Share of the frame a photograph needs for its label to fit. */
const LABEL_ROOM = 30;
const KEY_STEP = 4;
const KEY_STEP_LARGE = 10;

const frame = requireElement('[data-before-after]');
let split = 50;
let scrollLink: ScrollTrigger | undefined;

function setSplit(value: number) {
  split = Math.min(MAX, Math.max(MIN, value));
  frame.style.setProperty('--split', `${split}%`);
  frame.setAttribute('aria-valuenow', String(Math.round(split)));
  frame.classList.toggle('hides-before', split < LABEL_ROOM);
  frame.classList.toggle('hides-after', split > 100 - LABEL_ROOM);
}

/** From the first drag or key press on, the visitor is in control. */
function takeOver() {
  scrollLink?.kill();
  scrollLink = undefined;
}

function moveToPointer(event: PointerEvent) {
  takeOver();
  const { left, width } = frame.getBoundingClientRect();
  setSplit(((event.clientX - left) / width) * 100);
}

const isDragging = () => frame.classList.contains('is-dragging');

frame.addEventListener('pointerdown', (event) => {
  frame.setPointerCapture(event.pointerId);
  frame.classList.add('is-dragging');
  // A finger may be about to scroll, so touch only moves the slider once it drags.
  if (event.pointerType === 'mouse') moveToPointer(event);
});
frame.addEventListener('pointermove', (event) => {
  if (isDragging()) moveToPointer(event);
});
for (const type of ['pointerup', 'pointercancel'] as const) {
  frame.addEventListener(type, () => frame.classList.remove('is-dragging'));
}

frame.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
  const targets: Record<string, number> = {
    ArrowLeft: split - step,
    ArrowDown: split - step,
    ArrowRight: split + step,
    ArrowUp: split + step,
    Home: MIN,
    End: MAX,
  };
  const target = targets[event.key];
  if (target === undefined) return;
  event.preventDefault();
  takeOver();
  setSplit(target);
});

if (!prefersReducedMotion()) {
  scrollLink = ScrollTrigger.create({
    trigger: frame,
    start: 'top 70%',
    end: 'bottom 60%',
    onUpdate: ({ progress }) =>
      setSplit(gsap.utils.interpolate(SCROLL_RANGE.from, SCROLL_RANGE.to, progress)),
  });
}
