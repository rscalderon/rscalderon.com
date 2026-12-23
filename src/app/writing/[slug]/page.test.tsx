// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getEssays } from '@/lib/writing';
import { generateMetadata } from './page';

describe('essay page metadata', () => {
  it.each(getEssays())('describes $slug for search engines and shared links', async ({ slug, title, date, summary }) => {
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
      images: [{ url: `/writing/${slug}/opengraph-image`, width: 1200, height: 630, type: 'image/png', alt: title }],
    });
  });
});
