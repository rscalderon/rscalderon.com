// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { bio } from '@/lib/identity';
import AboutPage, { metadata } from './page';

describe('about page', () => {
  const html = renderToStaticMarkup(<AboutPage />);

  it('has the full bio in the server-rendered HTML', () => {
    expect(html).toContain(`>${bio}</p>`);
  });

  it('has the full name in its title, and its own canonical', () => {
    expect(metadata.title).toBe('About Rodrigo Samour Calderon');
    expect(metadata.alternates?.canonical).toBe('/about');
  });

  it('links to the profiles but not to itself', () => {
    expect(html).toContain('href="https://www.linkedin.com/in/rodrigosamourcalderon/"');
    expect(html).not.toContain('href="/about"');
  });

  it('has JSON-LD that parses', () => {
    const json = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)?.[1];
    expect(JSON.parse(json!)['@graph']).toHaveLength(2);
  });
});
