export interface ProcessPhase {
  title: string;
  body: string;
  deliverables: string[];
  duration: string;
}

export const processPhases: ProcessPhase[] = [
  {
    title: 'Discovery',
    body: 'We talk, walk the site, and see if we’re the right fit. No cost, no obligation.',
    deliverables: ['Intro call', 'Site walk', 'Budget range'],
    duration: '1–2 weeks',
  },
  {
    title: 'Preconstruction',
    body: 'We price every line with your architect while the drawings can still change.',
    deliverables: ['Line-item budget', 'Buildability review', 'Schedule'],
    duration: '4–8 weeks',
  },
  {
    title: 'Planning',
    body: 'We file permits, sign the trades, and order materials early.',
    deliverables: ['Permits filed', 'Trades under contract', 'Materials ordered'],
    duration: '6–12 weeks',
  },
  {
    title: 'Construction',
    body: 'We build with an owner on site, and report to you every week.',
    deliverables: ['Weekly report', 'Priced change orders', 'Progress photos'],
    duration: 'Depends on the project',
  },
  {
    title: 'Quality control',
    body: 'We check each phase against the drawings, and fix problems before they’re covered up.',
    deliverables: [
      'Phase inspections',
      'Issues logged and fixed',
      'Independent testing where needed',
    ],
    duration: 'Throughout',
  },
  {
    title: 'Handover',
    body: 'We walk it with you, finish the punch list, and stay reachable afterward.',
    deliverables: ['Final walkthrough', 'Punch list to zero', 'As-builts and warranties'],
    duration: '2–4 weeks',
  },
];

/** Contents of the weekly package sent to the owner and architect. */
export const weeklyReport = [
  'Progress',
  'The next three weeks',
  'Budget vs. contract',
  'Open questions',
  'Dated site photos',
  'Decisions we need from you',
];

/** What happens after the contact form is sent. */
export const inquirySteps = [
  {
    title: 'An owner reads it',
    body: 'If we’re not the right fit, we’ll say so.',
    when: 'Within 1 business day',
  },
  {
    title: 'A short call',
    body: 'Twenty minutes on scope, site, timeline and budget.',
    when: 'Within the first week',
  },
  { title: 'Site walk and a written range', body: 'No obligation.', when: '1–2 weeks' },
];
