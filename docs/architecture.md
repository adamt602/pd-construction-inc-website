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

## Decisions and trade-offs

**Astro without a UI framework.** The interactive parts are a menu, filters, a photograph viewer, a
comparison slider and two forms. Native `<dialog>` and `<details>` cover focus handling, Escape and
exclusivity, so a framework would add weight without removing code.

**Real URLs instead of one page.** The previous site kept every view at `/`. Each page and project
now has an address that can be shared, bookmarked and indexed. The only public address before was
`/`, which is unchanged, so no redirects are needed.

**Generated images are committed.** The originals total almost 700 MB and some contain GPS
coordinates, so they stay out of the repository and CI cannot regenerate variants. The cost is about
117 MB of WebP files in git; each is written once and only changes when its photograph does.

**WebP only.** Every browser that can run the site's CSS supports it. AVIF would save a little more
but would double the committed files. Social previews are JPEG because some platforms require it.

**Hero slides load late.** Only the first slide is in the document; the others sit in a `<template>`
until the page has loaded, so the slideshow never competes with the first photograph.

**Reveal animations depend on scripts.** Content is hidden for animation only when the `js` class is
present, and never when the visitor prefers reduced motion.

**Self-hosted fonts.** Two variable WOFF2 files in `src/assets/fonts/` replace requests to Google.
The brand's weights are 400, 600 and 800.

## Third parties

| Service            | Used for              | Loaded             |
| ------------------ | --------------------- | ------------------ |
| Formspree          | Contact form          | On submit          |
| Brevo (Sendinblue) | Newsletter            | On submit          |
| OpenStreetMap      | Contact page map      | When scrolled near |
| YouTube            | CARNE y ARENA film    | When scrolled near |
| pravatar.cc        | Testimonial portraits | When scrolled near |
