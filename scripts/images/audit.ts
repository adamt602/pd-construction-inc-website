/**
 * Read-only report on the originals archive and the published variants:
 * sizes, embedded GPS data, exact copies and visually similar photographs.
 *
 *   npm run images:audit
 */
import { stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { DEFAULT_CONCURRENCY, ORIGINALS_DIR, OUTPUT_DIR } from './config';
import {
  findSourcePhotos,
  formatBytes,
  hashFile,
  listFiles,
  readManifest,
  runPool,
} from './library';

const LARGEST_SHOWN = 10;
const HASH_SIZE = 8;
/** Differing bits, out of 64, below which two photographs are reported as similar. */
const SIMILARITY_THRESHOLD = 4;
const EXIF_GPS_TAG = 0x8825;

interface Report {
  key: string;
  bytes: number;
  hash: string;
  perceptualHash: bigint;
  hasGps: boolean;
}

/** Difference hash: whether each pixel of a tiny greyscale copy is brighter than its neighbour. */
async function perceptualHash(file: string): Promise<bigint> {
  const pixels = await sharp(file)
    .rotate()
    .greyscale()
    .resize(HASH_SIZE + 1, HASH_SIZE, { fit: 'fill' })
    .raw()
    .toBuffer();
  let hash = 0n;
  for (let row = 0; row < HASH_SIZE; row += 1) {
    for (let column = 0; column < HASH_SIZE; column += 1) {
      const index = row * (HASH_SIZE + 1) + column;
      hash = (hash << 1n) | BigInt(pixels[index]! > pixels[index + 1]!);
    }
  }
  return hash;
}

const differingBits = (a: bigint, b: bigint) => (a ^ b).toString(2).replaceAll('0', '').length;

/** Looks for the GPS pointer among the entries of the first EXIF directory. */
function containsGps(exif: Buffer | undefined): boolean {
  const HEADER_LENGTH = 6; // "Exif\0\0"
  if (!exif || exif.length < HEADER_LENGTH + 8) return false;
  const tiff = exif.subarray(HEADER_LENGTH);
  const isLittleEndian = tiff.toString('latin1', 0, 2) === 'II';
  const uint16 = (offset: number) =>
    isLittleEndian ? tiff.readUInt16LE(offset) : tiff.readUInt16BE(offset);
  const directory = isLittleEndian ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
  if (directory + 2 > tiff.length) return false;
  for (let entry = 0; entry < uint16(directory); entry += 1) {
    const offset = directory + 2 + entry * 12;
    if (offset + 2 > tiff.length) return false;
    if (uint16(offset) === EXIF_GPS_TAG) return true;
  }
  return false;
}

const photos = await findSourcePhotos(ORIGINALS_DIR);
const reports: Report[] = [];
sharp.concurrency(1);
await runPool(photos, DEFAULT_CONCURRENCY, async ({ key, file }) => {
  const [{ size }, { exif }, hash, similarityHash] = await Promise.all([
    stat(file),
    sharp(file).metadata(),
    hashFile(file),
    perceptualHash(file),
  ]);
  reports.push({
    key,
    bytes: size,
    hash,
    perceptualHash: similarityHash,
    hasGps: containsGps(exif),
  });
});
reports.sort((a, b) => b.bytes - a.bytes);

const manifest = await readManifest();
const published = await listFiles(OUTPUT_DIR);
const publishedBytes = (await Promise.all(published.map((file) => stat(file)))).reduce(
  (total, { size }) => total + size,
  0,
);

const print = (title: string, lines: string[]) =>
  console.log(`\n${title}: ${lines.length}${lines.map((line) => `\n  ${line}`).join('')}`);

console.log(
  `Originals: ${reports.length} files, ${formatBytes(reports.reduce((sum, { bytes }) => sum + bytes, 0))}` +
    `\nPublished: ${published.length} files, ${formatBytes(publishedBytes)} in ${path.relative('.', OUTPUT_DIR)}`,
);
print(
  'Largest originals',
  reports.slice(0, LARGEST_SHOWN).map(({ key, bytes }) => `${formatBytes(bytes)}  ${key}`),
);
print(
  'Not processed yet (run npm run images:optimize)',
  reports.filter(({ key }) => !manifest[key]).map(({ key }) => key),
);
print(
  'Originals containing GPS coordinates (removed from published files)',
  reports.filter(({ hasGps }) => hasGps).map(({ key }) => key),
);

const exact: string[] = [];
const similar: string[] = [];
reports.forEach((a, index) => {
  for (const b of reports.slice(index + 1)) {
    if (a.hash === b.hash) exact.push(`${a.key} = ${b.key}`);
    else if (differingBits(a.perceptualHash, b.perceptualHash) <= SIMILARITY_THRESHOLD) {
      similar.push(`${a.key} ~ ${b.key}`);
    }
  }
});
print('Exact copies (published once)', exact);
print('Visually similar (review by eye; nothing is removed)', similar);
