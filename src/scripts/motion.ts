/**
 * Scroll animations, declared in markup with data-motion:
 *  - `lines`  headline lines rise into place
 *  - `rise`   element, or each child of `rise-children`, fades up
 *  - `drift`  photograph moves slightly slower than the page inside its frame
 *  - `words`  statement brightens word by word while it is read
 *  - `hero`   opening photograph pulls back as the page leaves it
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

function animateRise() {
  const children = select('rise-children').flatMap((parent) => [...parent.children]);
  const targets = [...select('rise'), ...children].filter(isBelowFold);
  if (targets.length === 0) return;
  gsap.set(targets, { opacity: 0, y: 36 });
  ScrollTrigger.batch(targets, {
    start: START,
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      }),
  });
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

function animateWords() {
  for (const statement of select('words')) {
    const { words } = SplitText.create(statement, { type: 'words', aria: 'none', tag: 'span' });
    gsap.from(words, {
      opacity: 0.18,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 52%', scrub: true },
    });
  }
}

function animateHero() {
  for (const hero of select('hero')) {
    const [media, content] = [
      hero.querySelector('[data-hero-media]'),
      hero.querySelector('[data-hero-content]'),
    ];
    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      })
      .fromTo(
        media,
        { clipPath: 'inset(0% 0% 0% 0%)' },
        { clipPath: 'inset(0% 4% 8% 4%)', yPercent: 10 },
        0,
      )
      .to(content, { opacity: 0, y: -60, duration: 0.35 }, 0);
  }
}

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // Line breaks are only final once the brand font has loaded.
  void document.fonts.ready.then(() => {
    animateLines();
    animateWords();
    animateRise();
    animateDrift();
    animateHero();
  });
});
