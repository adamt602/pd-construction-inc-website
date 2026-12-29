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

/** Contact is a button beside these. */
export const primaryNavigation = [
  { label: 'Projects', href: routes.projects },
  { label: 'Gallery', href: routes.gallery },
  { label: 'Services', href: routes.services },
  { label: 'About', href: routes.about },
  { label: 'Process', href: routes.process },
] as const;
