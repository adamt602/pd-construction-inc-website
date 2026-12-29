/**
 * Keeps the gallery ahead of the reader. Each photograph is requested at the width of
 * its own tile (Safari has no `sizes="auto"`), several screens before it is reached.
 */
const LOOK_AHEAD = '400% 0px';
/** Tiles need less than full Retina density; the full-screen viewer has the large files. */
const DENSITY = 0.75;

const gallery = document.querySelector<HTMLElement>('[data-photo-gallery]')!;

const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      const image = target.querySelector('img');
      if (!isIntersecting || !image) continue;
      observer.unobserve(target);
      image.sizes = `${Math.round(target.clientWidth * DENSITY)}px`;
      image.loading = 'eager';
    }
  },
  { rootMargin: LOOK_AHEAD },
);

// Tiles hidden by the filter are not on screen, so they wait until they are shown.
for (const tile of gallery.children) observer.observe(tile);

export {};
