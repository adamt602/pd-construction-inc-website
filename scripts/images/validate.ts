/**
 * Fails when published images are missing, orphaned, oversized, carry metadata, or
 * do not match the manifest. Runs in CI, so it never needs the originals.
 *
 *   npm run images:validate
 */
import { stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {
  DEFAULT_CONCURRENCY,
  MAX_VARIANT_BYTES,
  OUTPUT_DIR,
  SOCIAL_DIR,
  UNMANAGED_DIRS,
} from './config';
import { formatBytes, listFiles, readManifest, readSocialImages, runPool } from './library';

/** Rounding while resizing can move the aspect ratio by a fraction of a percent. */
const ASPECT_TOLERANCE = 0.01;

const problems: string[] = [];
const manifest = await readManifest();
const expected = new Map<string, { width: number; aspect: number }>();

for (const [key, entry] of Object.entries(manifest)) {
  if (entry.duplicateOf) {
    if (!manifest[entry.duplicateOf]) problems.push(`${key}: copy of unknown ${entry.duplicateOf}`);
    continue;
  }
  if (entry.widths.length === 0) problems.push(`${key}: no variants`);
  for (const width of entry.widths) {
    if (width > entry.width) problems.push(`${key}: ${width}px variant is upscaled`);
    expected.set(path.join(OUTPUT_DIR, `${key}-${width}.webp`), {
      width,
      aspect: entry.width / entry.height,
    });
  }
}

const social = await readSocialImages();
for (const [key, name] of social) {
  if (!manifest[key]) problems.push(`social image ${name}: unknown source ${key}`);
}
const socialFiles = new Set(
  [...social.values()].map((name) => path.join(SOCIAL_DIR, `${name}.jpg`)),
);

const isUnmanaged = (file: string) =>
  UNMANAGED_DIRS.some((dir) => file.startsWith(path.join(OUTPUT_DIR, dir) + path.sep));
const files = (await listFiles(OUTPUT_DIR)).filter((file) => !isUnmanaged(file));
const present = new Set(files);
for (const file of [...expected.keys(), ...socialFiles]) {
  if (!present.has(file)) problems.push(`missing ${path.relative(OUTPUT_DIR, file)}`);
}

await runPool(files, DEFAULT_CONCURRENCY, async (file) => {
  const name = path.relative(OUTPUT_DIR, file);
  const target = expected.get(file);
  if (!target && !socialFiles.has(file)) {
    problems.push(`orphaned ${name}`);
    return;
  }
  const [{ size }, metadata] = await Promise.all([stat(file), sharp(file).metadata()]);
  if (size > MAX_VARIANT_BYTES) problems.push(`${name} is ${formatBytes(size)}`);
  if (metadata.exif || metadata.xmp || metadata.iptc) problems.push(`${name} contains metadata`);
  if (!target) return;
  const aspect = metadata.width / metadata.height;
  if (metadata.width !== target.width) problems.push(`${name} is ${metadata.width}px wide`);
  if (Math.abs(aspect / target.aspect - 1) > ASPECT_TOLERANCE)
    problems.push(`${name} is distorted`);
});

if (problems.length > 0) {
  console.error(`${problems.length} image problem(s):\n${problems.sort().join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`${files.length} published images match the manifest.`);
}
