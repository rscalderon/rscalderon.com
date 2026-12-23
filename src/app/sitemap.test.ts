import { describe, it, expect } from 'vitest';
import { getEssays } from '@/lib/writing';
import sitemap from './sitemap';

describe('sitemap', () => {
  it('lists home, contact-info, places/visited and the writing section', () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.some((u) => u.endsWith('/writing'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/contact-info'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/places/visited'))).toBe(true);
    expect(urls.some((u) => !u.endsWith('/contact-info') && !u.endsWith('/places/visited') && !u.includes('/writing'))).toBe(true);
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
