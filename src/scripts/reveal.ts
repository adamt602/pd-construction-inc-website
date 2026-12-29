/** Plays the entrance animations declared with data-reveal (styles/reveal.css). */
const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-revealed');
      observer.unobserve(target);
    }
  },
  // The tall top margin also reveals whatever a fast scroll jumped past.
  { rootMargin: '100000px 0px -40px 0px' },
);

document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));

export {};
