// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { formatDate, getEssays } from '@/lib/writing';
import EssayPage, { generateMetadata } from './page';

describe('essay page metadata', () => {
  it.each(getEssays())(
    'describes $slug for search engines and shared links',
    async ({ slug, title, date, summary }) => {
      const metadata = await generateMetadata({ params: Promise.resolve({ slug }) });

      expect(metadata.title).toBe(`${title} — Rodrigo S. Calderon`);
      expect(metadata.description).toBe(summary);
      expect(metadata.alternates?.canonical).toBe(`/writing/${slug}`);
      expect(metadata.openGraph).toMatchObject({
        type: 'article',
        title,
        description: summary,
        url: `/writing/${slug}`,
        publishedTime: date,
        images: [
          {
            url: `/writing/${slug}/opengraph-image`,
            width: 1200,
            height: 630,
            type: 'image/png',
            alt: title,
          },
        ],
      });
    },
  );
});

describe('essay page', () => {
  it.each(getEssays())(
    'names the author of $slug, then its date and reading time',
    async ({ slug, date, minutes }) => {
      const html = renderToStaticMarkup(await EssayPage({ params: Promise.resolve({ slug }) }));
      const byline = /<\/h1><p[^>]*>(.*?)<\/p>/.exec(html)![1];

      expect(byline.replace(/<[^>]+>/g, '')).toBe(
        `By Rodrigo S. Calderon, ${formatDate(date)}, ${minutes} min read`,
      );
      const author = /<a [^>]*>/.exec(byline)![0];
      expect(author).toContain('rel="author"');
      expect(author).toContain('href="/"');
    },
  );
});
