export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  email: string;
  phone: string;
  /** Image key; members without a portrait get a monogram panel. */
  photo?: string;
}

export const team: TeamMember[] = [
  {
    name: 'Peter Borrego',
    role: 'Co-owner, field',
    bio: 'On your site every day. He runs the trades and makes decisions on the spot.',
    email: 'peter@pdconstructioninc.com',
    phone: '310.864.9371',
  },
  {
    name: 'Diane Reulein',
    role: 'Co-owner, operations and budget',
    bio: 'Runs your budget, contracts, change orders and insurance.',
    email: 'diane@pdconstructioninc.com',
    phone: '661.269.1899',
    photo: 'company/team-diane-reulein',
  },
  {
    name: 'Kristen Potter',
    role: 'Office manager',
    bio: 'Keeps permits, deliveries, inspections and the calendar moving.',
    email: 'kristen@pdconstructioninc.com',
    phone: '661.269.1899',
    photo: 'company/team-kristen-potter',
  },
];
