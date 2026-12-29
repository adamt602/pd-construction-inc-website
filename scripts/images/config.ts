import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');

/** Full-resolution originals. Git-ignored: they never leave this machine. */
export const ORIGINALS_DIR = path.join(ROOT, 'photo-archive/originals');

/** Generated WebP variants. Committed, because CI has no access to the originals. */
export const OUTPUT_DIR = path.join(ROOT, 'public/images');

/** Social-sharing previews, one JPEG per project cover plus the homepage. */
export const SOCIAL_DIR = path.join(OUTPUT_DIR, 'social');

/** Hand-maintained assets the pipeline must never touch. */
export const UNMANAGED_DIRS = ['branding'];

export const MANIFEST_PATH = path.join(ROOT, 'src/data/generated/image-manifest.json');
export const PROJECTS_DIR = path.join(ROOT, 'src/content/projects');

export const RASTER_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff']);

/** Phones and thumbnails use the small widths, laptops and large displays the rest. */
export const STANDARD_WIDTHS = [320, 480, 640, 960, 1280, 1920];

/** Extra width for photographs that fill the screen: homepage slides and project covers. */
export const HERO_WIDTH = 2560;

/** Quality 80 is visually indistinguishable from the originals at display size (docs/images.md). */
export const WEBP_OPTIONS = { quality: 80, effort: 5, smartSubsample: true } as const;

/** Tiny blurred preview, inlined in the page and shown until the photograph arrives. */
export const PLACEHOLDER_WIDTH = 16;
export const PLACEHOLDER_OPTIONS = { quality: 30, effort: 6 } as const;

export const SOCIAL_WIDTH = 1200;
export const SOCIAL_JPEG_OPTIONS = { quality: 80, mozjpeg: true } as const;
export const HOMEPAGE_SOCIAL_KEY = 'homepage/photo-hero-dusk';

/** Bump to force every image to be re-encoded after changing the settings above. */
export const PIPELINE_VERSION = 1;

/** Leaves two cores free so the machine stays responsive. */
export const DEFAULT_CONCURRENCY = Math.max(1, os.availableParallelism() - 2);

/** Any single published image above this size fails validation. */
export const MAX_VARIANT_BYTES = 1_500_000;
