// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { GET as feed } from '@/app/writing/feed.xml/route';
import { GET as llms } from '@/app/llms.txt/route';
import { SITE_URL, essaySchema } from './site';
import { getEssays } from './writing';

describe('what search engines and AI tools read', () => {
  it.each(getEssays())('names the author and date of $slug in structured data', (essay) => {
    const nodes = essaySchema(essay)['@graph'] as Record<string, unknown>[];
    const post = nodes.find((n) => n['@type'] === 'BlogPosting')!;
    const person = nodes.find((n) => n['@type'] === 'Person')!;
    expect(post).toMatchObject({ headline: essay.title, datePublished: essay.date, author: { '@id': person['@id'] } });
  });

  it.each([
    ['feed.xml', feed],
    ['llms.txt', llms],
  ])('lists every essay in %s', async (_, get) => {
    const text = await get().text();
    for (const { slug } of getEssays()) expect(text).toContain(`${SITE_URL}/writing/${slug}`);
  });
});
