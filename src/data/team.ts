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
    role: 'Co-Owner — Field',
    bio: 'Co-owner and the firm’s presence on site, every day. He walks your job personally, sequences every trade, and is the person you and your architect talk to when a decision needs to be made — on the spot, not relayed back from an office.',
    email: 'peter@pdconstructioninc.com',
    phone: '310.864.9371',
  },
  {
    name: 'Diane Reulein',
    role: 'Co-Owner — Operations & Budget',
    bio: 'Co-owner, and the person who makes sure your investment is protected. She runs your budget and line-item tracking, contracts and change orders, insurance and compliance — every number that reaches you has already been through her.',
    email: 'diane@pdconstructioninc.com',
    phone: '661.269.1899',
    photo: 'company/team-diane-reulein',
  },
  {
    name: 'Kristen Potter',
    role: 'Office Manager',
    bio: 'In the office every day, keeping your project moving — scheduling trades, handling permits and paperwork, coordinating deliveries and inspections, and keeping the calendar honest so nothing slips.',
    email: 'kristen@pdconstructioninc.com',
    phone: '661.269.1899',
    photo: 'company/team-kristen-potter',
  },
];
