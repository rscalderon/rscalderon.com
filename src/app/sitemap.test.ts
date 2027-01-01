import { describe, it, expect } from 'vitest';
import { getEssays } from '@/lib/writing';
import sitemap from './sitemap';

describe('sitemap', () => {
  it('lists home, about, writing and places/visited, but not the page robots.txt blocks', () => {
    const paths = sitemap().map((e) => new URL(e.url).pathname);
    expect(paths).toEqual(expect.arrayContaining(['/', '/about', '/writing', '/places/visited']));
    expect(paths).not.toContain('/contact-info');
  });

  it('lists every essay', () => {
    const slugs = sitemap().flatMap((e) => e.url.split('/writing/')[1] ?? []);
    expect(slugs).toEqual(getEssays().map((e) => e.slug));
  });

  it('dates each essay by its own date', () => {
    const essay = sitemap().find((e) => e.url.endsWith('/writing/cut-your-github-actions-bill'));
    expect(new Date(essay!.lastModified!).toISOString()).toMatch(/^2026-12-22T/);
  });
});
