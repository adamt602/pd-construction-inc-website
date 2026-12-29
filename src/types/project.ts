import { z } from 'astro/zod';

export const projectCategories = ['Residential', 'Commercial', 'Cultural'] as const;

const photoSchema = z.object({
  /** Key into the image manifest: path below `photo-archive/originals`, without extension. */
  image: z.string(),
  alt: z.string().min(1),
});

/**
 * The project contract. Content files are validated against it at build time, and
 * a future API response should satisfy it unchanged (docs/backend-migration.md).
 */
export const projectSchema = z.strictObject({
  order: z.number().int().positive(),
  name: z.string().min(1),
  category: z.enum(projectCategories),
  scope: z.string(),
  location: z.string(),
  year: z.string().optional(),
  architect: z.string().optional(),
  summary: z.string(),
  story: z.array(z.string()).min(1),
  challenge: z.string(),
  materials: z.string(),
  cover: photoSchema,
  gallery: z.array(
    photoSchema.extend({
      shape: z.enum(['wide', 'tall', 'standard']),
      /** Shown under "All" on the gallery page when the project has too many photographs. */
      highlight: z.boolean().optional(),
    }),
  ),
  video: z
    .discriminatedUnion('type', [
      z.object({ type: z.literal('youtube'), id: z.string() }),
      z.object({ type: z.literal('file'), src: z.string().startsWith('/') }),
    ])
    .optional(),
});

export type ProjectCategory = (typeof projectCategories)[number];
export type ProjectPhoto = z.infer<typeof photoSchema>;
export type ProjectData = z.infer<typeof projectSchema>;

/** `slug` is the stable identifier: it is the file name, the URL segment and the future API id. */
export type Project = ProjectData & { slug: string };
