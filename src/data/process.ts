export interface ProcessPhase {
  title: string;
  body: string;
  deliverables: string[];
  duration: string;
}

export const processPhases: ProcessPhase[] = [
  {
    title: 'Discovery',
    body: 'A conversation and a site walk to understand the project and confirm we are the right builder for it. No cost, no obligation.',
    deliverables: ['Introductory call', 'Site walk', 'Budget range & fit'],
    duration: '1–2 weeks',
  },
  {
    title: 'Preconstruction',
    body: 'We price the work line by line and review it for buildability alongside your architect, while the drawings can still be adjusted. You leave with a firm budget and a working schedule.',
    deliverables: [
      'A precise, line-item budget',
      'Confirmation your design can be built as drawn',
      'A schedule you can rely on',
    ],
    duration: '4–8 weeks',
  },
  {
    title: 'Planning and Coordination',
    body: 'With the budget set, we file for permits, contract each trade, and order long-lead materials ahead of need. By mobilization day, every subcontractor and delivery date is already on the schedule.',
    deliverables: [
      'Permits filed and moving',
      'Every trade under contract',
      'Materials ordered ahead of time',
    ],
    duration: '6–12 weeks',
  },
  {
    title: 'Construction',
    body: 'Building begins with an owner of the firm on site throughout. Every week you receive the same written report: progress, budget against contract, a three-week look-ahead, and any decision we need from you.',
    deliverables: ['Weekly owner report', 'Priced change orders', 'Dated progress photos'],
    duration: 'Project dependent',
  },
  {
    title: 'Quality Control',
    body: 'Each phase is inspected against the drawings and specifications before it is closed out. Deficiencies are logged, corrected, and re-checked, with independent testing where the work calls for it.',
    deliverables: [
      'Every phase inspected before it’s covered up',
      'Issues caught and fixed immediately',
      'Independent testing where it counts',
    ],
    duration: 'Ongoing',
  },
  {
    title: 'Completion and Handover',
    body: 'We walk the finished project with you and your architect, close every item on the punch list, and hand over a complete record: as-built drawings, warranties, and manuals. We stay reachable after handover — the warranty is ours to honor.',
    deliverables: ['Final walkthrough', 'Punch list to zero', 'As-builts & warranties'],
    duration: '2–4 weeks',
  },
];

/** Contents of the weekly package sent to the owner and architect. */
export const weeklyReport = [
  'Written progress report',
  'Updated three-week look-ahead',
  'Running budget vs. contract',
  'Open questions & approvals, tracked for you',
  'Dated site photography',
  'Any decisions we need from you',
];

/** What happens after the contact form is sent. */
export const inquirySteps = [
  {
    title: 'An owner reads it',
    body: 'Your inquiry goes to an owner of the firm, not into a queue. If the project is not a fit for us, we will tell you plainly and point you toward someone better suited.',
    when: 'Within 1 business day',
  },
  {
    title: 'A short call',
    body: 'Twenty minutes on scope, site, timeline, and budget range — enough for us both to know whether a site walk is worth the time.',
    when: 'Within the first week',
  },
  {
    title: 'Site walk and a written range',
    body: 'We walk the property with you, review whatever drawings exist, and follow up with an order-of-magnitude range in writing — no obligation attached.',
    when: '1–2 weeks',
  },
];
