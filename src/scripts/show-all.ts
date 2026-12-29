/** Reveals the rest of a large project gallery. */
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const button = document.querySelector<HTMLButtonElement>('[data-show-all]');

button?.addEventListener('click', () => {
  const gallery = button.previousElementSibling!;
  const firstNew = gallery.querySelector<HTMLElement>('.more a');
  gallery.classList.add('is-expanded');
  button.remove();
  // Keyboard users continue where the new photographs begin.
  firstNew?.focus({ preventScroll: true });
  ScrollTrigger.refresh();
});
