import { links } from '@/lib/links';

export type Direction = [x: number, y: number, z: number];

/** How close (in radians, ~29°) a beacon must be to the explorer to be opened. */
export const ACTIVE_ANGLE = 0.5;

// The explorer starts on top of the planet (y = 1). Starting lower keeps the first beacon
// out of reach until they walk.
const TOP = 0.7;
const BOTTOM = -0.85;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
/** Puts the first beacon on the side facing the camera. */
const START_ANGLE = 1.2;

/** Spread `count` unit vectors evenly over the planet, in a spiral from top to bottom. */
export function beaconDirections(count: number): Direction[] {
  return Array.from({ length: count }, (_, i) => {
    const y = TOP + (BOTTOM - TOP) * ((i + 0.5) / count);
    const r = Math.sqrt(1 - y * y);
    const angle = START_ANGLE + GOLDEN_ANGLE * i;
    return [Math.cos(angle) * r, y, Math.sin(angle) * r];
  });
}

const destinations = [
  ...links.map(({ label, href }) => ({ label, href })),
  { label: 'Contact', href: '/contact-info' },
];
const directions = beaconDirections(destinations.length);

/** One beacon per link, plus Contact. */
export const BEACONS = destinations.map((d, i) => ({ ...d, dir: directions[i] }));
