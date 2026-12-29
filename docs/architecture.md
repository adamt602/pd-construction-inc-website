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

The original visual design is the brand: outlined page titles, serif headings, staggered project
rows, numbered boxes, tickers and the moving client reviews. Changes keep it.

Review portraits are drawings until a client supplies a photograph (`photo` in `testimonials.ts`). Stock
photographs are not used, because they would present strangers as clients.

Words and navigation follow Steve Krug's _Don't Make Me Think_:

- Each page says what it is in one line. Each section has one job and a plain heading.
- One solid button per view marks the main action; other actions are outlined or text links.
- The phone number and "Contact us" are in the header of every page.
- Copy is cut until removing another word would lose a fact. Long project stories are one click away.
- Nothing is smaller than 12px, and body text is at least 16px.

## Motion

- `data-reveal` (`styles/reveal.css`, `scripts/reveal.ts`): entrances for boxes, rows and photographs.
- `data-motion` (`scripts/motion.ts`): headline lines and drifting photographs, using GSAP.
- `scripts/house-build.ts`: the homepage house is built from the ground up, once, when it is first seen.
  It lasts about 34 seconds, waits while off screen and has a pause button. Steps are in `data/house-build.ts`.
- `scripts/filter.ts`: filtered projects glide to their new places, using GSAP Flip.

Rules that keep motion from costing usability:

- Scrolling is never captured, slowed or pinned.
- Without scripts, everything is visible.
- With reduced motion enabled, entrances are skipped and the reviews become a row to scroll by hand.

Photographs open in PhotoSwipe, which supports swipe, pinch and keyboard. It loads on first use.

## Decisions and trade-offs

**Astro without a UI framework.** The interactive parts are a menu, filters, a comparison
slider and two forms. Native `<dialog>` and `<details>` cover focus handling, Escape and exclusivity,
so a framework would add weight without removing code.

**Real URLs instead of one page.** The previous site kept every view at `/`. Each page and project
now has an address that can be shared, bookmarked and indexed. The only public address before was
`/`, which is unchanged, so no redirects are needed.

**Every photograph ships in up to seven sizes.** Browsers pick from 320 to 2560 px for their screen.
Photographs shimmer while they download and fade in when ready (`styles/photo-loading.css`). The
gallery states the width of each tile in `sizes` and loads four screens ahead (`scripts/gallery-loading.ts`).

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
