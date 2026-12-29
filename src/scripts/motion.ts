/**
 * Scroll animations, declared in markup with data-motion. Simple entrances use
 * data-reveal instead (styles/reveal.css).
 *  - `lines`  headline lines rise into place
 *  - `drift`  photograph moves slightly slower than the page inside its frame
 *
 * Usability rules: scrolling is never captured, elements already on screen are never
 * hidden, and nothing depends on this file to be visible. With reduced motion
 * nothing runs at all.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const START = 'top 88%';

const select = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-motion="${name}"]`);
const isBelowFold = (element: Element) => element.getBoundingClientRect().top > window.innerHeight;

function animateLines() {
  for (const heading of select('lines').filter(isBelowFold)) {
    SplitText.create(heading, {
      type: 'lines',
      mask: 'lines',
      aria: 'none',
      autoSplit: true,
      onSplit: ({ lines }) =>
        gsap.from(lines, {
          yPercent: 105,
          duration: 0.9,
          stagger: 0.09,
          ease: 'power4.out',
          scrollTrigger: { trigger: heading, start: START, once: true },
        }),
    });
  }
}

function animateDrift() {
  for (const image of select('drift')) {
    gsap.fromTo(
      image,
      { yPercent: -5, scale: 1.12 },
      {
        yPercent: 5,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: { trigger: image.parentElement, scrub: true },
      },
    );
  }
}

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // Line breaks are only final once the brand font has loaded.
  void document.fonts.ready.then(() => {
    animateLines();
    animateDrift();
  });
});
