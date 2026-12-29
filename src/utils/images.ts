import manifestJson from '../data/generated/image-manifest.json';
import type { ImageManifest } from '../types/image';

const manifest: ImageManifest = manifestJson;

/** Served to browsers without srcset support and to crawlers. */
const FALLBACK_WIDTH = 1280;

export interface ResolvedImage {
  src: string;
  srcset: string;
  width: number;
  height: number;
  placeholder: string;
  /** Largest published file, for full-screen viewing. */
  full: { src: string; width: number; height: number };
}

/** Looks up the published files for a photograph, failing the build when it was never processed. */
export function resolveImage(key: string, images: ImageManifest = manifest): ResolvedImage {
  const entry = images[key];
  if (!entry) {
    throw new Error(
      `Unknown image "${key}". Add the original, then run "npm run images:optimize".`,
    );
  }
  const url = (width: number) => `/images/${entry.duplicateOf ?? key}-${width}.webp`;
  const largest = entry.widths.at(-1)!;
  const fallback = entry.widths.find((width) => width >= FALLBACK_WIDTH) ?? largest;
  return {
    src: url(fallback),
    srcset: entry.widths.map((width) => `${url(width)} ${width}w`).join(', '),
    width: entry.width,
    height: entry.height,
    placeholder: entry.placeholder,
    full: {
      src: url(largest),
      width: largest,
      height: Math.round((largest * entry.height) / entry.width),
    },
  };
}
