// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Home, { metadata } from './page';

describe('homepage', () => {
  const html = renderToStaticMarkup(<Home />);

  it('keeps the short name as the heading', () => {
    expect(html).toMatch(/<h1[^>]*>Rodrigo S\. Calderon<\/h1>/);
  });

  it('labels the name with the role', () => {
    expect(html).toMatch(/>AI Engineer<\/p>\s*<h1/);
    expect(html).not.toContain('Full-Stack');
  });

  it('has the intro and full name in the server-rendered HTML', () => {
    expect(html).toContain(
      '>I’m an AI Engineer based in Miami and the Application Lead at OutRival.</p>',
    );
    // Only in the JSON-LD, for searches.
    expect(html).toContain('"Rodrigo Samour Calderon"');
  });

  it('has JSON-LD that parses', () => {
    const json = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)?.[1];
    expect(JSON.parse(json!)['@graph']).toHaveLength(2);
  });

  it('has its own canonical and share image', () => {
    expect(metadata.alternates?.canonical).toBe('/');
    expect(metadata.openGraph).toMatchObject({ url: '/', images: [{ url: '/opengraph-image' }] });
  });
});
