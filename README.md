# PD Construction Inc. website

The public website of PD Construction Inc., a general contractor in Southern California:
<https://pdconstructioninc.com>

It is a static, multi-page site built with [Astro](https://astro.build) and TypeScript, hosted on
GitHub Pages. Visitors receive plain HTML, CSS and a small amount of JavaScript for motion.

## Getting started

Requires Node.js 22 (`.nvmrc`).

```sh
npm ci
npm run dev        # http://localhost:4321
```

The original photographs are **not** needed to develop or build. They are only needed to add or
re-encode photographs; see [docs/images.md](docs/images.md).

## Commands

| Command                    | Purpose                                                                  |
| -------------------------- | ------------------------------------------------------------------------ |
| `npm run dev`              | Development server with live reload                                      |
| `npm run build`            | Production build in `dist/`                                              |
| `npm run preview`          | Serve the production build locally                                       |
| `npm run check`            | Everything CI runs except browser tests                                  |
| `npm test`                 | Unit tests                                                               |
| `npm run test:e2e`         | Browser and accessibility tests against `dist/` (run `build` first)      |
| `npm run test:e2e:live`    | The same tests against the live site; forms are stubbed, nothing is sent |
| `npm run lint`             | ESLint                                                                   |
| `npm run typecheck`        | Strict TypeScript check, including `.astro` files                        |
| `npm run format`           | Format with Prettier                                                     |
| `npm run images:audit`     | Report sizes, GPS data and duplicates among the originals                |
| `npm run images:optimize`  | Create WebP variants for new or changed originals                        |
| `npm run images:validate`  | Verify that published images are complete and clean                      |
| `npm run validate:build`   | Check links, images and files in `dist/`                                 |
| `npm run measure -- [url]` | Lighthouse with real throttling (`--desktop` for desktop)                |

Browser tests need a one-time `npx playwright install chromium webkit`.

## Structure

```
.github/workflows/   Checks and deployment
docs/                Architecture, photographs, future backend
public/              Copied to the site as is: CNAME, icons, generated images, video
scripts/             Image pipeline, build validation, performance measurement
src/
  components/        Grouped by the page area they belong to; ui/ holds shared pieces
  config/            Company facts, form endpoints, navigation
  content/projects/  One JSON file per project
  data/              Page copy and the generated image manifest
  layouts/           The shared document shell
  pages/             One file per URL
  scripts/           Browser behaviour, one small module per feature
  styles/            Design tokens and global styles
  types/, utils/     Shared contracts and helpers
tests/               Unit tests (Vitest) and browser tests (Playwright)
photo-archive/       Local only, git-ignored: original photographs and the previous site
```

## Common changes

- **Phone, email, address, social links:** `src/config/site.ts`
- **Page copy:** `src/data/*.ts`, or the page itself in `src/pages/`
- **Colours, type sizes, spacing:** `src/styles/tokens.css`
- **Add or edit a project, add photographs:** [docs/images.md](docs/images.md)

## Deployment

Open a pull request; the workflow checks it. Merging to `main` runs the same checks again and then
publishes `dist/`. If any check fails, nothing is deployed and the current site stays online.

To roll back, revert the merge commit on `main`, or re-run the deploy job of an earlier successful
run in the repository's Actions tab.

The custom domain is set by `public/CNAME` and the repository's Pages settings.

## Further reading

- [Architecture and decisions](docs/architecture.md)
- [Projects and photographs](docs/images.md)
- [Adding a backend later](docs/backend-migration.md)
