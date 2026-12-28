/**
 * The only module that knows where projects come from. Pages depend on these
 * functions, so replacing static files with an API means changing this file alone.
 */
import { getCollection } from 'astro:content';
import type { Project } from '../types/project';

export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection('projects');
  return entries.map(({ id, data }) => ({ ...data, slug: id })).sort((a, b) => a.order - b.order);
}

/** Selected work on the homepage, in display order. */
const HOMEPAGE_PROJECTS = [
  'westridge-residence',
  'wild-beast-calarts',
  'wasatch-residence',
  'lhuillier-flagship',
];

export async function getHomepageProjects(): Promise<Project[]> {
  const projects = await getProjects();
  return HOMEPAGE_PROJECTS.map((slug) => {
    const project = projects.find((candidate) => candidate.slug === slug);
    if (!project) throw new Error(`Homepage project "${slug}" does not exist`);
    return project;
  });
}
