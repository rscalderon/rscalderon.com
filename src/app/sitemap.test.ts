import { describe, it, expect } from 'vitest';
import { getEssays } from '@/lib/writing';
import sitemap from './sitemap';

describe('sitemap', () => {
  const entry = (path: string) =>
    sitemap().find((e) => e.url === `https://www.rscalderon.com${path}`);

  it('lists home, about, places/visited and the writing section', () => {
    expect(entry('')).toBeDefined();
    expect(entry('/about')).toBeDefined();
    expect(entry('/places/visited')).toBeDefined();
    expect(entry('/writing')).toBeDefined();
  });

  it('leaves out contact-info, which robots.txt blocks', () => {
    expect(entry('/contact-info')).toBeUndefined();
  });

  it('lists every essay', () => {
    const slugs = sitemap().flatMap((e) => e.url.split('/writing/')[1] ?? []);
    expect(slugs).toEqual(getEssays().map((e) => e.slug));
  });

  it('dates each essay by its own date, and /writing by the newest essay', () => {
    expect(entry('/writing/cut-your-github-actions-bill')?.lastModified).toBe('2026-12-22');
    expect(entry('/writing')?.lastModified).toBe(getEssays()[0].date);
  });

  it('gives no date where the last change is unknown', () => {
    expect(entry('')).not.toHaveProperty('lastModified');
    expect(entry('/places/visited')).not.toHaveProperty('lastModified');
  });
});
