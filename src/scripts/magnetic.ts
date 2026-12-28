/** Photographs lean away from the pointer while a round label follows it. */
import { prefersReducedMotion } from './dom';

const ZOOM = 1.07;
const MAX_SHIFT = 12;

if (window.matchMedia('(hover: hover)').matches && !prefersReducedMotion()) {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const x = event.clientX - left;
      const y = event.clientY - top;
      const shift = (position: number, size: number) =>
        `${(-(position / size - 0.5) * 2 * MAX_SHIFT).toFixed(1)}px`;
      element.style.setProperty('--zoom', String(ZOOM));
      element.style.setProperty('--shift-x', shift(x, width));
      element.style.setProperty('--shift-y', shift(y, height));
      element.style.setProperty('--pointer-x', `${x}px`);
      element.style.setProperty('--pointer-y', `${y}px`);
      element.classList.add('is-hovered');
    });
    element.addEventListener('pointerleave', () => {
      for (const property of ['--zoom', '--shift-x', '--shift-y']) {
        element.style.removeProperty(property);
      }
      element.classList.remove('is-hovered');
    });
  });
}
