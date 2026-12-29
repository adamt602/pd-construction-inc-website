/** Before/after comparison: drifts by itself until dragged or moved with the keyboard. */
import { onceVisible, prefersReducedMotion, requireElement } from './dom';

const MIN = 2;
const MAX = 98;
const DRIFT = { min: 28, max: 72, percentPerMs: 0.004 };
const KEY_STEP = 4;
const KEY_STEP_LARGE = 10;

const frame = requireElement('[data-before-after]');
let split = 50;
let isDrifting = false;
/** Set by the first drag or key press; the visitor stays in control from then on. */
let isTakenOver = false;
let isOnScreen = false;

function setSplit(value: number) {
  split = Math.min(MAX, Math.max(MIN, value));
  frame.style.setProperty('--split', `${split}%`);
  // Announcing every drift frame would flood assistive technology.
  if (!isDrifting) frame.setAttribute('aria-valuenow', String(Math.round(split)));
}

function drift() {
  if (isTakenOver) return;
  let direction = 1;
  let previous = performance.now();
  const tick = (now: number) => {
    if (!isDrifting) return;
    const elapsed = Math.min(now - previous, 100);
    previous = now;
    if (isOnScreen) {
      setSplit(split + direction * elapsed * DRIFT.percentPerMs);
      if (split >= DRIFT.max) direction = -1;
      if (split <= DRIFT.min) direction = 1;
    }
    requestAnimationFrame(tick);
  };
  isDrifting = true;
  requestAnimationFrame(tick);
}

function takeOver() {
  isTakenOver = true;
  isDrifting = false;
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
  new IntersectionObserver((entries) => {
    isOnScreen = entries.at(-1)?.isIntersecting ?? false;
  }).observe(frame);
  onceVisible(frame, drift);
}
