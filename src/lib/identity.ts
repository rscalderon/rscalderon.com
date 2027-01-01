import { links } from './links';
import type { Essay } from './writing';

/** The name people see: headings, titles and bylines. */
export const shortName = 'Rodrigo S. Calderon';
/** The name on LinkedIn, GitHub and Medium. In the intro and JSON-LD, so searches for it find this site. */
export const fullName = 'Rodrigo Samour Calderon';

export const siteUrl = 'https://www.rscalderon.com';

const role = `I’m ${fullName}, an AI Engineer based in Miami. I’m the Application Lead at OutRival`;
/** On the homepage. */
export const intro = `${role}.`;
/** On /about and in the terminal's `about`. */
export const bio = `${role}, and before that I was a product engineer at Wander, a founding engineer at Tatem (acquired by Wander), and a founding engineer at Aria Music. Previously, I was a management consultant at EY-Parthenon and a chief of staff to the CEO at Lactolac.`;

/** For search results. */
export const description = `${fullName} is an AI Engineer based in Miami. Application Lead at OutRival, previously at Wander, Tatem and Aria Music.`;

/** Profiles that are the same person. Medium is only here: the nav sends people to /writing instead. */
const profiles = [
  ...links.map((l) => l.href).filter((href) => href.startsWith('https://')),
  'https://medium.com/@samourcalderon',
];

const person = { '@id': `${siteUrl}/#person` };
const website = { '@id': `${siteUrl}/#website` };

const personNode = {
  '@type': 'Person',
  ...person,
  name: shortName,
  alternateName: [fullName, 'Rodrigo Samour Calderón'],
  givenName: 'Rodrigo',
  url: siteUrl,
  jobTitle: 'Application Lead',
  worksFor: { '@type': 'Organization', name: 'OutRival' },
  description,
  homeLocation: { '@type': 'Place', name: 'Miami' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of California, Berkeley' },
  sameAs: profiles,
};

export const homeJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      ...website,
      name: shortName,
      alternateName: [fullName, 'rscalderon.com'],
      url: siteUrl,
      publisher: person,
    },
    personNode,
  ],
});

export const aboutJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      url: `${siteUrl}/about`,
      mainEntity: person,
      isPartOf: website,
    },
    personNode,
  ],
});

export function essayJsonLd({ slug, title, summary, date }: Essay) {
  const url = `${siteUrl}/writing/${slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: summary,
    datePublished: date,
    image: `${url}/opengraph-image`,
    url,
    mainEntityOfPage: url,
    inLanguage: 'en',
    author: { '@type': 'Person', ...person, name: shortName, url: siteUrl },
    isPartOf: website,
  };
}

/** `<` is escaped so that text in the data can't close the script tag. */
export const serializeJsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
