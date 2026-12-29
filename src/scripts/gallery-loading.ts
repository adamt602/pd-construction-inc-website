/** Keeps the gallery ahead of the reader: photographs load several screens before they are reached. */
const LOOK_AHEAD = '400% 0px';

const gallery = document.querySelector<HTMLElement>('[data-photo-gallery]')!;

const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      const image = target.querySelector('img');
      if (!isIntersecting || !image) continue;
      observer.unobserve(target);
      image.loading = 'eager';
    }
  },
  { rootMargin: LOOK_AHEAD },
);

// Tiles hidden by the filter are not on screen, so they wait until they are shown.
for (const tile of gallery.children) observer.observe(tile);

export {};
