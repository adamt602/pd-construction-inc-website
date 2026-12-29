/** Opens gallery photographs full screen. Large files are requested only when shown. */
import { padIndex } from '../utils/format';
import { requireElement } from './dom';

const dialog = requireElement<HTMLDialogElement>('[data-lightbox]');
const image = requireElement<HTMLImageElement>('[data-lightbox-image]', dialog);
const caption = requireElement('[data-lightbox-caption]', dialog);
const project = requireElement('[data-lightbox-project]', dialog);
const count = requireElement('[data-lightbox-count]', dialog);
const gallery = requireElement('[data-gallery]');

/** Photographs in the current filter, captured when the viewer opens. */
let triggers: HTMLElement[] = [];
let currentIndex = 0;

const thumbnailOf = (trigger: HTMLElement) => requireElement<HTMLImageElement>('img', trigger);

function show(index: number) {
  currentIndex = (index + triggers.length) % triggers.length;
  const trigger = triggers[currentIndex];
  if (!trigger) return;
  const thumbnail = thumbnailOf(trigger);
  // Clearing the source first prevents the previous photograph lingering under a new caption.
  image.removeAttribute('srcset');
  image.removeAttribute('src');
  image.width = Number(thumbnail.getAttribute('width'));
  image.height = Number(thumbnail.getAttribute('height'));
  image.srcset = thumbnail.srcset;
  image.src = thumbnail.src;
  image.alt = thumbnail.alt;
  caption.textContent = thumbnail.alt;
  project.textContent = trigger.dataset.project ?? '';
  count.textContent = `${padIndex(currentIndex + 1)} / ${padIndex(triggers.length)}`;
}

gallery.addEventListener('click', (event) => {
  const trigger = (event.target as Element).closest<HTMLElement>('[data-lightbox-open]');
  if (!trigger) return;
  triggers = [...gallery.querySelectorAll<HTMLElement>('li:not([hidden]) > [data-lightbox-open]')];
  show(triggers.indexOf(trigger));
  dialog.showModal();
});

requireElement('[data-lightbox-previous]', dialog).addEventListener('click', () =>
  show(currentIndex - 1),
);
requireElement('[data-lightbox-next]', dialog).addEventListener('click', () =>
  show(currentIndex + 1),
);
requireElement('[data-lightbox-close]', dialog).addEventListener('click', () => dialog.close());
// A click that lands on the dialog itself is a click on the empty area around the photograph.
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') show(currentIndex - 1);
  if (event.key === 'ArrowRight') show(currentIndex + 1);
});
// Return focus to the photograph last viewed rather than the one first opened.
dialog.addEventListener('close', () => triggers[currentIndex]?.focus());
