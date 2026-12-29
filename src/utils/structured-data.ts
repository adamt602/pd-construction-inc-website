import { routes } from '../config/navigation';
import { site } from '../config/site';
import type { Project } from '../types/project';

const absolute = (path: string) => new URL(path, site.url).href;

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'GeneralContractor',
  '@id': absolute('/#organization'),
  name: site.name,
  description: site.description,
  url: absolute('/'),
  logo: absolute('/images/branding/pd-logo.svg'),
  image: absolute('/images/social/home.jpg'),
  telephone: `+1${site.phone}`,
  email: site.email,
  foundingDate: site.foundingYear,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.postalCode,
    addressCountry: 'US',
  },
  areaServed: site.region,
  openingHours: 'Mo-Fr 07:00-17:00',
  sameAs: [site.social.instagram],
};

export function projectBreadcrumbs({ name }: Project) {
  const trail = [
    { name: 'Home', path: routes.home },
    { name: 'Projects', path: routes.projects },
    { name },
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path && { item: absolute(item.path) }),
    })),
  };
}
