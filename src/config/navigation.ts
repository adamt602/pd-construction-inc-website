export const routes = {
  home: '/',
  projects: '/projects/',
  gallery: '/gallery/',
  services: '/services/',
  about: '/about/',
  process: '/process/',
  contact: '/contact/',
  privacy: '/privacy/',
} as const;

export const projectPath = (slug: string) => `${routes.projects}${slug}/`;

/** Contact is a button beside these. The photo gallery is a view of Projects, not a rival to it. */
export const primaryNavigation = [
  { label: 'Projects', href: routes.projects },
  { label: 'Services', href: routes.services },
  { label: 'Process', href: routes.process },
  { label: 'About', href: routes.about },
] as const;

/** Whether `href` is the section of the site that `path` belongs to. */
export function isCurrentSection(href: string, path: string): boolean {
  return path.startsWith(href) || (href === routes.projects && path === routes.gallery);
}
