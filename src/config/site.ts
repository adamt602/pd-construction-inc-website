/** Company facts and integration endpoints. The only place these values are written down. */
export const site = {
  name: 'PD Construction Inc.',
  url: 'https://pdconstructioninc.com',
  description:
    'A licensed general contractor building custom homes, renovations, and commercial spaces across Southern California since 2012.',
  foundingYear: '2012',
  copyrightYear: '2026',
  email: 'office@pdconstructioninc.com',
  phone: '6612691899',
  license: 'CSLB Lic. #972699',
  region: 'Southern California',
  address: {
    street: '16654 Soledad Canyon Rd',
    city: 'Canyon Country',
    state: 'CA',
    postalCode: '91387',
  },
  social: {
    instagram: 'https://www.instagram.com/pdconstructioninc/',
    linkedin: 'https://www.linkedin.com/',
  },
} as const;

/** Third-party services that receive form submissions. A future API replaces these URLs. */
export const formEndpoints = {
  inquiry: 'https://formspree.io/f/xpqvnywp',
  newsletter:
    'https://29cfec07.sibforms.com/serve/MUIFAEYK8Wo4U_cfyujbXLxrsRRlJem8GxFhlJfYxkfw3fCsFTDoCcw-ovVSI9le6St_T5f08xvw7TetLO-UBQjg8siBeIjBsrncDzThSkO5JnFw-Mkg6LnwVekF_X8sJnAKn6vWLjgp1IsbZi1X7Yhhp64qm-umaEEayRr6DsnbXl6N9jt821AU0hdHiInmzbIDzWzeNmUO7mUryQ==',
} as const;
