/** Full-screen photographs with swipe, pinch and keyboard control. The viewer loads on first use. */
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';
import { prefersReducedMotion } from './dom';

const animation = prefersReducedMotion() ? 'none' : 'zoom';

const lightbox = new PhotoSwipeLightbox({
  gallery: '[data-photo-gallery]',
  // Photographs hidden by a filter are left out.
  children: 'li:not([hidden]) > a',
  pswpModule: () => import('photoswipe'),
  showHideAnimationType: animation,
  bgOpacity: 0.96,
  padding: { top: 56, bottom: 88, left: 0, right: 0 },
  closeTitle: 'Close',
  zoomTitle: 'Zoom',
  arrowPrevTitle: 'Previous photo',
  arrowNextTitle: 'Next photo',
});

lightbox.on('uiRegister', () => {
  lightbox.pswp?.ui?.registerElement({
    name: 'description',
    order: 9,
    isButton: false,
    appendTo: 'root',
    onInit: (element, viewer) => {
      viewer.on('change', () => {
        const link = viewer.currSlide?.data.element;
        const name = document.createElement('strong');
        name.textContent = link?.dataset.label ?? '';
        element.replaceChildren(name, link?.querySelector('img')?.alt ?? '');
      });
    },
  });
});

lightbox.init();
