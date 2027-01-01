import { describe, it, expect } from 'vitest';
import { links } from './links';

describe('links', () => {
  it('lists About, Writing, LinkedIn and GitHub, in that order', () => {
    expect(links.map((l) => l.label)).toEqual(['About', 'Writing', 'LinkedIn', 'GitHub']);
  });

  it('points About and Writing at this site and the others at absolute https URLs', () => {
    const [about, writing, ...others] = links;
    expect(about).toMatchObject({ href: '/about', handle: 'rscalderon.com/about' });
    expect(writing).toMatchObject({ href: '/writing', handle: 'rscalderon.com/writing' });
    for (const l of others) {
      expect(l.href).toMatch(/^https:\/\//);
      expect(l.handle.length).toBeGreaterThan(0);
    }
  });
});
