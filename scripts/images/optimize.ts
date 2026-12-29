/**
 * Generates responsive WebP variants from the local originals archive.
 *
 *   npm run images:optimize -- [--dry-run] [--force] [--concurrency=8]
 *
 * Originals are only ever read. Unchanged photographs are skipped.
 */
import { copyFile, mkdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import type { ImageManifest, ImageManifestEntry } from '../../src/types/image';
import * as config from './config';
import {
  findSourcePhotos,
  formatBytes,
  hashFile,
  listFiles,
  pathExists,
  readManifest,
  readSocialImages,
  runPool,
  selectWidths,
  type SourcePhoto,
} from './library';

const { values: options } = parseArgs({
  options: {
    'dry-run': { type: 'boolean', default: false },
    force: { type: 'boolean', default: false },
    concurrency: { type: 'string', default: String(config.DEFAULT_CONCURRENCY) },
  },
});

const concurrency = Number(options.concurrency);
if (!Number.isInteger(concurrency) || concurrency < 1) {
  throw new Error(`--concurrency must be a positive whole number, got "${options.concurrency}"`);
}
// Parallelism comes from the pool; one libvips thread per image avoids oversubscription.
sharp.concurrency(1);

const variantPath = (key: string, width: number) =>
  path.join(config.OUTPUT_DIR, `${key}-${width}.webp`);
const socialPath = (name: string) => path.join(config.SOCIAL_DIR, `${name}.jpg`);

/** Writes through a temporary file so an interrupted run never leaves a half-written image. */
async function writeAtomically(target: string, write: (temporary: string) => Promise<unknown>) {
  await mkdir(path.dirname(target), { recursive: true });
  const temporary = `${target}.tmp`;
  try {
    await write(temporary);
    await rename(temporary, target);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function createPlaceholder(file: string): Promise<string> {
  const preview = await sharp(file)
    .rotate()
    .resize({ width: config.PLACEHOLDER_WIDTH })
    .webp(config.PLACEHOLDER_OPTIONS)
    .toBuffer();
  return `data:image/webp;base64,${preview.toString('base64')}`;
}

async function writeVariants(source: SourcePhoto, widths: number[], nativeWidth?: number) {
  for (const width of widths) {
    await writeAtomically(variantPath(source.key, width), (temporary) =>
      width === nativeWidth
        ? copyFile(source.file, temporary)
        : // rotate() bakes in the EXIF orientation. Sharp converts to sRGB and
          // drops all metadata, including GPS coordinates, by default.
          sharp(source.file)
            .rotate()
            .resize({ width, withoutEnlargement: true })
            .webp(config.WEBP_OPTIONS)
            .toFile(temporary),
    );
  }
}

async function writeSocialImage(source: SourcePhoto, name: string) {
  await writeAtomically(socialPath(name), (temporary) =>
    sharp(source.file)
      .rotate()
      .resize({ width: config.SOCIAL_WIDTH, withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg(config.SOCIAL_JPEG_OPTIONS)
      .toFile(temporary),
  );
}

/** Deletes generated files the manifest no longer refers to. Never touches originals. */
async function removeStaleOutput(manifest: ImageManifest, socialNames: Iterable<string>) {
  const expected = new Set([...socialNames].map(socialPath));
  for (const [key, entry] of Object.entries(manifest)) {
    if (!entry.duplicateOf) entry.widths.forEach((width) => expected.add(variantPath(key, width)));
  }
  const unmanaged = config.UNMANAGED_DIRS.map(
    (dir) => path.join(config.OUTPUT_DIR, dir) + path.sep,
  );
  for (const file of await listFiles(config.OUTPUT_DIR)) {
    if (expected.has(file) || unmanaged.some((dir) => file.startsWith(dir))) continue;
    console.log(`remove stale ${path.relative(config.OUTPUT_DIR, file)}`);
    if (!options['dry-run']) await rm(file);
  }
}

const photos = await findSourcePhotos(config.ORIGINALS_DIR);
if (photos.length === 0) {
  throw new Error(`No originals found in ${config.ORIGINALS_DIR}. See docs/images.md.`);
}
const keys = new Set<string>();
for (const { key, file } of photos) {
  if (keys.has(key)) throw new Error(`Two originals would both be published as "${key}": ${file}`);
  keys.add(key);
}

const previous = await readManifest();
const social = await readSocialImages();
const results = new Map<string, ImageManifestEntry>();
const failures: string[] = [];
let finished = 0;
let skipped = 0;

// Hash first, so duplicates resolve to the same photograph whatever order encoding finishes in.
const hashes = new Map<string, string>();
await runPool(photos, concurrency, async ({ key, file }) => {
  hashes.set(key, await hashFile(file));
});
const firstKeyByHash = new Map<string, string>();
for (const { key } of photos) {
  const hash = hashes.get(key)!;
  if (!firstKeyByHash.has(hash)) firstKeyByHash.set(hash, key);
}

async function processPhoto(source: SourcePhoto) {
  const { key, file } = source;
  const socialName = social.get(key);
  const isHero = key.startsWith('homepage/') || socialName !== undefined;
  const hash = hashes.get(key)!;
  const metadata = await sharp(file).metadata();
  const { width, height } = metadata.autoOrient;

  const firstKey = firstKeyByHash.get(hash)!;
  const fingerprint = `v${config.PIPELINE_VERSION}-${hash.slice(0, 16)}`;
  const old = previous[key];
  const isSameSource = old?.fingerprint === fingerprint && !options.force;
  const entry: ImageManifestEntry = {
    width,
    height,
    widths: selectWidths(width, isHero),
    ...(firstKey !== key && { duplicateOf: firstKey }),
    placeholder: (isSameSource && old.placeholder) || (await createPlaceholder(file)),
    fingerprint,
  };

  // A width added to the settings is encoded without touching files that are still valid.
  const missingWidths: number[] = [];
  for (const size of entry.duplicateOf ? [] : entry.widths) {
    if (!isSameSource || !(await pathExists(variantPath(key, size)))) missingWidths.push(size);
  }
  const needsSocial =
    socialName !== undefined && !(isSameSource && (await pathExists(socialPath(socialName))));

  finished += 1;
  const progress = `[${String(finished).padStart(3)}/${photos.length}]`;
  if (isSameSource && missingWidths.length === 0 && !needsSocial) {
    skipped += 1;
  } else if (options['dry-run']) {
    console.log(`${progress} would write ${key} (${missingWidths.join(', ')})`);
  } else {
    // An upload that is already a clean WebP is published as is at its native size.
    const isCleanWebp = metadata.format === 'webp' && !metadata.exif && !metadata.xmp;
    await writeVariants(source, missingWidths, isCleanWebp ? width : undefined);
    if (needsSocial) await writeSocialImage(source, socialName);
    const note = entry.duplicateOf ? `duplicate of ${entry.duplicateOf}` : missingWidths.join(', ');
    console.log(`${progress} ${key} (${note})`);
  }
  results.set(key, entry);
}

const startedAt = performance.now();
await runPool(photos, concurrency, async (photo) => {
  try {
    await processPhoto(photo);
  } catch (error) {
    failures.push(`${photo.key}: ${error instanceof Error ? error.message : String(error)}`);
    // Keep the last good entry so one corrupt upload cannot unpublish a photograph.
    if (previous[photo.key]) results.set(photo.key, previous[photo.key]!);
  }
});

const manifest: ImageManifest = Object.fromEntries(
  [...results].sort(([a], [b]) => a.localeCompare(b, 'en')),
);
await removeStaleOutput(manifest, social.values());
if (!options['dry-run']) {
  await mkdir(path.dirname(config.MANIFEST_PATH), { recursive: true });
  await writeFile(config.MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}

const totalSize = async (files: string[]) =>
  (await Promise.all(files.map(async (file) => (await stat(file)).size))).reduce(
    (a, b) => a + b,
    0,
  );
const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
console.log(
  `\n${photos.length} photographs, ${skipped} unchanged, ${failures.length} failed in ${seconds}s` +
    ` using ${concurrency} workers` +
    `\nOriginals ${formatBytes(await totalSize(photos.map(({ file }) => file)))}` +
    ` -> published ${formatBytes(await totalSize(await listFiles(config.OUTPUT_DIR)))} (all sizes)`,
);
if (failures.length > 0) {
  console.error(`\nFailed:\n${failures.join('\n')}`);
  process.exitCode = 1;
}
