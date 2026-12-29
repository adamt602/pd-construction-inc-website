import type { Project, ProjectPhoto } from '../types/project';

/** Projects with more photographs than this show only their highlights under "All". */
export const MAX_PHOTOS_PER_PROJECT = 30;

export interface GalleryPhoto extends ProjectPhoto {
  projectSlug: string;
  projectName: string;
  /** Whether the photograph appears before a project filter is chosen. */
  inOverview: boolean;
}

/** Every photograph once, cover first, in project order. */
export function collectGalleryPhotos(projects: readonly Project[]): GalleryPhoto[] {
  return projects.flatMap(({ slug, name, cover, gallery }) => {
    const photos = [
      { ...cover, highlight: true },
      ...gallery.filter((photo) => photo.image !== cover.image),
    ];
    const showAll = photos.length <= MAX_PHOTOS_PER_PROJECT;
    return photos.map(({ image, alt, highlight = false }) => ({
      image,
      alt,
      projectSlug: slug,
      projectName: name,
      inOverview: showAll || highlight,
    }));
  });
}
