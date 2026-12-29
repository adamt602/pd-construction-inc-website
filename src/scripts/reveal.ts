/** Plays the entrance animations declared with data-reveal (styles/reveal.css). */
const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-revealed');
      observer.unobserve(target);
    }
  },
  { rootMargin: '0px 0px -40px 0px' },
);

document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
