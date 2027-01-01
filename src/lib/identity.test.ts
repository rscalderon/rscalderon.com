import { describe, expect, it } from 'vitest';
import { aboutJsonLd, essayJsonLd, homeJsonLd, serializeJsonLd } from './identity';
import { links } from './links';
import { getEssays } from './writing';

const PERSON = 'https://www.rscalderon.com/#person';
const WEBSITE = 'https://www.rscalderon.com/#website';

describe('homeJsonLd', () => {
  const graph = homeJsonLd()['@graph'];
  const node = (type: string) => graph.find((n) => n['@type'] === type);

  it('ties the short name to the full name', () => {
    expect(node('WebSite')).toMatchObject({
      '@id': WEBSITE,
      name: 'Rodrigo S. Calderon',
      alternateName: ['Rodrigo Samour Calderon', 'rscalderon.com'],
      publisher: { '@id': PERSON },
    });
    expect(node('Person')).toMatchObject({
      '@id': PERSON,
      name: 'Rodrigo S. Calderon',
      alternateName: ['Rodrigo Samour Calderon', 'Rodrigo Samour Calderón'],
    });
  });

  it('links LinkedIn, GitHub and Medium, and keeps Medium out of the nav', () => {
    expect(node('Person')).toMatchObject({
      sameAs: [
        'https://www.linkedin.com/in/rodrigosamourcalderon/',
        'https://github.com/rscalderon',
        'https://medium.com/@samourcalderon',
      ],
    });
    expect(JSON.stringify(links)).not.toMatch(/medium/i);
  });

  it('has no phone or email', () => {
    expect(JSON.stringify(graph)).not.toMatch(/telephone|email/i);
  });
});

describe('aboutJsonLd', () => {
  it('is a profile page about the same person', () => {
    const [page, person] = aboutJsonLd()['@graph'];
    expect(page).toMatchObject({
      '@type': 'ProfilePage',
      url: 'https://www.rscalderon.com/about',
      mainEntity: { '@id': PERSON },
      isPartOf: { '@id': WEBSITE },
    });
    expect(person).toEqual(homeJsonLd()['@graph'][1]);
  });
});

describe('essayJsonLd', () => {
  it.each(getEssays())('describes $slug with absolute URLs and the same author', (essay) => {
    const url = `https://www.rscalderon.com/writing/${essay.slug}`;
    const data = essayJsonLd(essay);

    expect(data).toMatchObject({
      '@type': 'BlogPosting',
      headline: essay.title,
      description: essay.summary,
      datePublished: essay.date,
      image: `${url}/opengraph-image`,
      url,
      mainEntityOfPage: url,
      inLanguage: 'en',
      author: {
        '@type': 'Person',
        '@id': PERSON,
        name: 'Rodrigo S. Calderon',
        url: 'https://www.rscalderon.com',
      },
      isPartOf: { '@id': WEBSITE },
    });
    expect(data).not.toHaveProperty('dateModified');
  });
});

describe('serializeJsonLd', () => {
  it('cannot close its script tag, and still parses to the same data', () => {
    const data = { headline: '</script><script>alert(1)</script>' };
    const json = serializeJsonLd(data);

    expect(json).not.toContain('<');
    expect(json).toContain('\\u003c/script>');
    expect(JSON.parse(json)).toEqual(data);
  });
});
