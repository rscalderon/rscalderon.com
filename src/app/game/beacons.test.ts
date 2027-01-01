import { describe, expect, it } from 'vitest';
import { links } from '@/lib/links';
import { ACTIVE_ANGLE, BEACONS, beaconDirections, type Direction } from './beacons';

const angle = (a: Direction, b: Direction) =>
  Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));

describe('beacons', () => {
  it('has one for every link, plus Contact', () => {
    expect(BEACONS.map((b) => b.href)).toEqual([...links.map((l) => l.href), '/contact-info']);
    for (const { dir } of BEACONS) expect(dir).toHaveLength(3);
  });

  it.each(Array.from({ length: 20 }, (_, i) => i + 1))('places %i of them', (count) => {
    const dirs = beaconDirections(count);
    expect(dirs).toHaveLength(count);
    for (const [i, dir] of dirs.entries()) {
      expect(Math.hypot(...dir)).toBeCloseTo(1);
      // None is within reach before the explorer moves.
      expect(angle(dir, [0, 1, 0])).toBeGreaterThan(ACTIVE_ANGLE);
      for (const other of dirs.slice(i + 1)) expect(angle(dir, other)).toBeGreaterThan(0.4);
    }
  });
});
