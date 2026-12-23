import { describe, it, expect } from 'vitest';
import { links } from './links';

describe('links', () => {
  it('lists Writing, LinkedIn and GitHub, in that order', () => {
    expect(links.map((l) => l.label)).toEqual(['Writing', 'LinkedIn', 'GitHub']);
  });

  it('points Writing at this site and the others at absolute https URLs', () => {
    const [writing, ...others] = links;
    expect(writing).toMatchObject({ href: '/writing', handle: 'rscalderon.com/writing' });
    for (const l of others) {
      expect(l.href).toMatch(/^https:\/\//);
      expect(l.handle.length).toBeGreaterThan(0);
    }
  });
});
