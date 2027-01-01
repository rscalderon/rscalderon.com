import type { Essay } from './writing';

/** The one address search engines should index. Every other host redirects here. */
export const SITE_URL = 'https://www.rscalderon.com';

/** Full name, as on LinkedIn and GitHub. Search engines need it to connect the three. */
export const FULL_NAME = 'Rodrigo Samour Calderon';
/** The name shown on the site. */
export const NAME = 'Rodrigo S. Calderon';
export const JOB_TITLE = 'Full-Stack AI Engineer';
export const DESCRIPTION =
  'Rodrigo Samour Calderon is a full-stack AI engineer in Miami, formerly a consultant at EY-Parthenon. Read his essays on AI and software engineering.';

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: FULL_NAME,
  alternateName: [NAME, 'Rodrigo Calderon', 'rscalderon'],
  url: SITE_URL,
  jobTitle: JOB_TITLE,
  description: DESCRIPTION,
  homeLocation: { '@type': 'City', name: 'Miami' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of California, Berkeley' },
  knowsAbout: ['Artificial intelligence', 'Full-stack software engineering', 'TypeScript', 'React', 'CI/CD'],
  sameAs: ['https://www.linkedin.com/in/rodrigosamourcalderon/', 'https://github.com/rscalderon'],
};

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: SITE_URL,
  name: NAME,
  alternateName: [FULL_NAME, 'rscalderon.com'],
  inLanguage: 'en',
  publisher: { '@id': PERSON_ID },
};

const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

export const homeSchema = () => graph(website, person);

export const aboutSchema = () =>
  graph(
    {
      '@type': 'ProfilePage',
      url: `${SITE_URL}/about`,
      name: `About ${FULL_NAME}`,
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: { '@id': PERSON_ID },
    },
    website,
    person,
  );

export function essaySchema({ slug, title, summary, date }: Essay) {
  const url = `${SITE_URL}/writing/${slug}`;
  return graph(
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: title,
      description: summary,
      url,
      mainEntityOfPage: url,
      image: `${url}/opengraph-image`,
      datePublished: date,
      inLanguage: 'en',
      author: { '@id': PERSON_ID },
      publisher: { '@id': PERSON_ID },
      isPartOf: { '@id': WEBSITE_ID },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: NAME, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Writing', item: `${SITE_URL}/writing` },
        { '@type': 'ListItem', position: 3, name: title, item: url },
      ],
    },
    website,
    person,
  );
}

/** Feed readers and some crawlers find the feed through this. Next drops it on pages that set `alternates` without it. */
export const feedLink = { 'application/rss+xml': [{ url: '/writing/feed.xml', title: `Writing by ${FULL_NAME}` }] };

/** The site's share image. Next drops it on pages that set `openGraph` without it. */
export const siteImage = [{ url: '/opengraph-image', width: 1200, height: 630, alt: `${FULL_NAME}, ${JOB_TITLE}` }];
