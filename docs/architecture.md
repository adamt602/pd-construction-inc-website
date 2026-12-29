# Architecture and decisions

## How a page is built

`src/pages/` defines the URLs. Each page composes section components inside
`layouts/BaseLayout.astro`, which owns metadata, header and footer. Text comes from `src/data/`,
company facts from `src/config/site.ts`, and projects from the `projects` content collection, which
is validated against `src/types/project.ts` at build time. `/projects/<slug>/` is generated from the
JSON file of the same name.

Everything is rendered to HTML at build time. Browser code only adds behaviour to existing markup.

## Conventions

- Components take data as props. Only pages and section components read from `src/data/`.
- Styles are scoped to their component. Values used more than once are tokens in `tokens.css`.
- Two breakpoints: 899px (compact navigation) and 760px (single column).
- Browser modules find their elements through `data-` attributes, never through styling classes.
- State is expressed in HTML where possible: `hidden`, `aria-pressed`, `aria-current`, `open`.

## Design principles

The site follows Steve Krug's _Don't Make Me Think_:

- Each page says what it is in one line. Each section has one job and a plain heading.
- One filled button per section is the main action; everything else is a text link.
- The phone number and "Contact us" are in the header of every page.
- Projects and photos are two views of the same work, so the menu lists them once.
- Copy is cut until removing another word would lose a fact. Long project stories are one click away.
- Nothing is smaller than 14px, and every control is at least 44px tall.

## Motion

`src/scripts/motion.ts` runs every scroll animation, declared in markup with `data-motion`. It uses
GSAP (ScrollTrigger, SplitText, Flip). Rules that keep it from costing usability:

- Scrolling is never captured, slowed or pinned.
- Elements on the first screen are never hidden, so motion cannot delay the page.
- CSS never hides content for an animation. If scripts fail, everything is still visible.
- With reduced motion enabled, none of it runs.

Photographs open in PhotoSwipe, which supports swipe, pinch and keyboard. It loads on first use.

## Decisions and trade-offs

**Astro without a UI framework.** The interactive parts are a menu, filters, a comparison
slider and two forms. Native `<dialog>` and `<details>` cover focus handling, Escape and exclusivity,
so a framework would add weight without removing code.

**Real URLs instead of one page.** The previous site kept every view at `/`. Each page and project
now has an address that can be shared, bookmarked and indexed. The only public address before was
`/`, which is unchanged, so no redirects are needed.

**Every photograph ships in up to seven sizes.** Browsers pick from 320 to 2560 px for their screen, and
a blurred preview of about 150 bytes is inlined so no space is ever blank.

**Generated images are committed.** The originals total almost 700 MB and some contain GPS
coordinates, so they stay out of the repository and CI cannot regenerate variants. The cost is about
125 MB of WebP files in git; each is written once and only changes when its photograph does.

**WebP only.** Every browser that can run the site's CSS supports it. AVIF would save a little more
but would double the committed files. Social previews are JPEG because some platforms require it.

**Hero slides load late.** Only the first slide is in the document; the others sit in a `<template>`
until the page has loaded, so the slideshow never competes with the first photograph.

**Self-hosted fonts.** Two variable WOFF2 files in `src/assets/fonts/` replace requests to Google.
The brand's weights are 400, 600 and 800.

## Third parties

| Service            | Used for           | Loaded             |
| ------------------ | ------------------ | ------------------ |
| Formspree          | Contact form       | On submit          |
| Brevo (Sendinblue) | Newsletter         | On submit          |
| OpenStreetMap      | Contact page map   | When scrolled near |
| YouTube            | CARNE y ARENA film | When scrolled near |
