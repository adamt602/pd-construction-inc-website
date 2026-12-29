import type { PortraitStyle } from '../components/ui/Portrait.astro';

export interface Testimonial {
  text: string;
  name: string;
  role: string;
  /** Drawn portrait shown until the client supplies a photograph. */
  portrait: PortraitStyle;
  /** Image key of a photograph of this client, used with their permission. */
  photo?: string;
}

export const testimonials: Testimonial[] = [
  {
    text: 'They held the detail we drew. On a house this exposed, that is the entire job — and it is rarer than it should be.',
    name: 'Architect of record',
    role: 'Hillside residence, Los Angeles',
    portrait: 'beard',
  },
  {
    text: 'Every change order came priced and approved before the work happened. We closed out within one percent of the original budget.',
    name: 'Owner',
    role: 'Commercial buildout, Los Angeles',
    portrait: 'bob',
  },
  {
    text: 'One phone number for eighteen months. Nothing got filtered, nothing got lost between the office and the field.',
    name: 'Homeowner',
    role: 'Custom residence, Santa Clarita Valley',
    portrait: 'short',
  },
  {
    text: 'The courtyard glazing was the whole design idea, and they built it to the sixteenth. No compromises came back to us as “that’s just how it’s done.”',
    name: 'Project architect',
    role: 'Coastal residence, Manhattan Beach',
    portrait: 'long',
  },
  {
    text: 'They started pricing during schematic design, so the budget conversation happened once instead of four times.',
    name: 'Owner’s Representative',
    role: 'Commercial project, Los Angeles',
    portrait: 'curly',
  },
  {
    text: 'Weekly updates with real numbers in them. I always knew where the job stood without having to ask.',
    name: 'Homeowner',
    role: 'Whole-house renovation, Los Angeles',
    portrait: 'bun',
  },
];
