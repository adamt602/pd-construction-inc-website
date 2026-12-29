# Projects and photographs

## Where photographs live

`photo-archive/originals/` holds the full-resolution originals. It is git-ignored and exists only on
the maintainer's computer: **back it up separately**, and note that `git clean -fdx` would delete it.

`public/images/` holds the generated WebP variants the site uses. Never edit these by hand, except
`branding/`.

`src/data/generated/image-manifest.json` connects the two. A photograph's key is its path below
`originals`, without extension, in lower case with dashes.

## Add photographs to a project

1. Copy the originals into `photo-archive/originals/projects/<slug>/`.
2. Preview and then create the variants:

   ```sh
   npm run images:optimize -- --dry-run
   npm run images:optimize
   ```

3. Add each photograph to `gallery` in `src/content/projects/<slug>.json`:

   ```json
   { "image": "projects/<slug>/<file-name>", "alt": "What the photograph shows", "shape": "wide" }
   ```

   `shape` is `wide`, `tall` or `standard`. Mark the best ones with `"highlight": true` if the
   project has many: the gallery's "All" view shows a limited number per project.

4. Run `npm run check` and commit the JSON, the manifest and `public/images/`.

## Add a project

Copy an existing file in `src/content/projects/`. The file name becomes the URL, so use lower case
and dashes, and do not rename it later. Give it a unique `order`. Add its photographs as above. The
project then appears on the projects page, in the gallery, in the filters and in the sitemap.

## What the pipeline does

- Applies the camera's rotation, then removes all metadata, including GPS coordinates.
- Creates 320, 480, 640, 960, 1280 and 1920 px variants, plus 2560 px for full-screen photographs. Smaller
  originals keep their own width; nothing is cropped or enlarged.
- Inlines a tiny blurred preview of each photograph, shown until the real one arrives.
- Skips unchanged photographs and existing sizes, publishes exact copies once and reports files it cannot read.
- Encodes WebP at quality 80, chosen by comparing 1:1 crops with the originals. After changing the
  settings in `scripts/images/config.ts`, increase `PIPELINE_VERSION`.

Options: `--dry-run`, `--force`, `--concurrency=4`. Originals are only ever read.
