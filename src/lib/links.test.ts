import { describe, it, expect } from 'vitest';
import { links } from './links';

describe('links', () => {
  it('lists Writing, About, LinkedIn and GitHub, in that order', () => {
    expect(links.map((l) => l.label)).toEqual(['Writing', 'About', 'LinkedIn', 'GitHub']);
  });

  it('points Writing and About at this site and the others at absolute https URLs', () => {
    const [writing, about, ...others] = links;
    expect(writing).toMatchObject({ href: '/writing', handle: 'rscalderon.com/writing' });
    expect(about).toMatchObject({ href: '/about', handle: 'rscalderon.com/about' });
    for (const l of others) {
      expect(l.href).toMatch(/^https:\/\//);
      expect(l.handle.length).toBeGreaterThan(0);
    }
  });
});
