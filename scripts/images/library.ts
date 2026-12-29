import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ImageManifest } from '../../src/types/image';
import {
  HERO_WIDTH,
  HOMEPAGE_SOCIAL_KEY,
  MANIFEST_PATH,
  PROJECTS_DIR,
  RASTER_EXTENSIONS,
  STANDARD_WIDTHS,
} from './config';

export interface SourcePhoto {
  /** Path below the originals folder without extension, e.g. `homepage/photo-hero-dusk`. */
  key: string;
  file: string;
}

export async function pathExists(target: string): Promise<boolean> {
  return access(target).then(
    () => true,
    () => false,
  );
}

export async function listFiles(directory: string): Promise<string[]> {
  if (!(await pathExists(directory))) return [];
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => path.join(entry.parentPath, entry.name))
    .sort();
}

export async function findSourcePhotos(directory: string): Promise<SourcePhoto[]> {
  const files = await listFiles(directory);
  return files
    .filter((file) => RASTER_EXTENSIONS.has(path.extname(file).toLowerCase()))
    .map((file) => ({ file, key: toImageKey(path.relative(directory, file)) }));
}

/** `Projects/My House/Front Door.JPG` -> `projects/my-house/front-door` */
export function toImageKey(relativePath: string): string {
  const { dir, name } = path.parse(relativePath);
  return [...dir.split(path.sep), name].filter(Boolean).map(toKebabCase).join('/');
}

export function toKebabCase(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Widths to generate for a photograph. Never exceeds the source width; a source
 * narrower than the largest target contributes its native width as the top size.
 */
export function selectWidths(sourceWidth: number, isHero: boolean): number[] {
  const targets = isHero ? [...STANDARD_WIDTHS, HERO_WIDTH] : STANDARD_WIDTHS;
  const largest = Math.min(sourceWidth, Math.max(...targets));
  return [...targets.filter((width) => width < largest), largest];
}

export async function hashFile(file: string): Promise<string> {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk as Buffer);
  return hash.digest('hex');
}

export async function readManifest(): Promise<ImageManifest> {
  if (!(await pathExists(MANIFEST_PATH))) return {};
  return JSON.parse(await readFile(MANIFEST_PATH, 'utf8')) as ImageManifest;
}

/** Maps each project cover to the name of its social preview, and adds the homepage. */
export async function readSocialImages(): Promise<Map<string, string>> {
  const social = new Map([[HOMEPAGE_SOCIAL_KEY, 'home']]);
  for (const file of await listFiles(PROJECTS_DIR)) {
    const project = JSON.parse(await readFile(file, 'utf8')) as { cover: { image: string } };
    social.set(project.cover.image, path.basename(file, '.json'));
  }
  return social;
}

/** Runs `task` over `items` with at most `limit` in flight. */
export async function runPool<T>(
  items: readonly T[],
  limit: number,
  task: (item: T) => Promise<void>,
): Promise<void> {
  const queue = items.values();
  const worker = async () => {
    for (const item of queue) await task(item);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

export function formatBytes(bytes: number): string {
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} KB`;
}
