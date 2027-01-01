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

  it('has the full name and role in the server-rendered HTML', () => {
    expect(html).toContain(
      '>I’m Rodrigo Samour Calderon, an AI Engineer based in Miami. I’m the Application Lead at OutRival.</p>',
    );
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
