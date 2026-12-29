/** What the homepage house animation shows, and when each step starts, in seconds at normal speed. */
export const houseSteps = [
  { at: 0, phase: 0, label: 'Surveying the site' },
  { at: 4, phase: 1, label: 'Drawing and pricing the design' },
  { at: 9, phase: 2, label: 'Permits and materials' },
  { at: 13, phase: 3, label: 'Digging the foundation' },
  { at: 18, phase: 3, label: 'Setting rebar, pouring footings' },
  { at: 21.5, phase: 3, label: 'Pouring the slab' },
  { at: 23.5, phase: 3, label: 'Raising the steel frame' },
  { at: 29.5, phase: 3, label: 'Framing the walls' },
  { at: 31, phase: 3, label: 'Plumbing and electrical' },
  { at: 33, phase: 3, label: 'Installing glass and siding' },
  { at: 37, phase: 4, label: 'Inspecting every detail' },
  { at: 40.5, phase: 5, label: 'Lights on, keys in hand' },
] as const;

export const HOUSE_DURATION = 46;

/** The build plays faster than normal; the handover does not, so the ending can sink in. */
export const BUILD_SPEED = 1.4;
