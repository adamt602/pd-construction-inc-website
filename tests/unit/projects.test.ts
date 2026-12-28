import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { projectSchema, type Project } from '../../src/types/project';
import { collectGalleryPhotos, MAX_PHOTOS_PER_PROJECT } from '../../src/utils/gallery';
import { resolveImage } from '../../src/utils/images';

const directory = path.resolve(import.meta.dirname, '../../src/content/projects');
const projects: Project[] = readdirSync(directory).map((file) => ({
  ...projectSchema.parse(JSON.parse(readFileSync(path.join(directory, file), 'utf8'))),
  slug: path.basename(file, '.json'),
}));

describe('project content', () => {
  it('uses URL-safe slugs and a unique display order', () => {
    for (const { slug } of projects) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(new Set(projects.map(({ order }) => order)).size).toBe(projects.length);
  });

  it.each(projects)('$slug refers only to processed photographs', ({ cover, gallery }) => {
    for (const { image } of [cover, ...gallery]) expect(() => resolveImage(image)).not.toThrow();
  });
});

describe('collectGalleryPhotos', () => {
  const photos = collectGalleryPhotos(projects);

  it('lists every photograph once', () => {
    expect(new Set(photos.map(({ image }) => image)).size).toBe(photos.length);
  });

  it('limits large projects to their highlights in the overview', () => {
    for (const { slug } of projects) {
      const own = photos.filter(({ projectSlug }) => projectSlug === slug);
      const shown = own.filter(({ inOverview }) => inOverview);
      expect(shown.length).toBeGreaterThan(0);
      expect(shown.length).toBeLessThanOrEqual(MAX_PHOTOS_PER_PROJECT);
      if (own.length <= MAX_PHOTOS_PER_PROJECT) expect(shown).toHaveLength(own.length);
    }
  });
});
