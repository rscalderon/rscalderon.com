import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { getEssays } from '@/lib/writing';

// /contact-info is left out because robots.txt blocks it. Only essays have a real date:
// stamping the rest with the build time teaches Google to ignore the dates.
export default function sitemap(): MetadataRoute.Sitemap {
  const essays = getEssays();

  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/writing`, lastModified: essays[0]?.date },
    ...essays.map(({ slug, date }) => ({ url: `${SITE_URL}/writing/${slug}`, lastModified: date })),
    { url: `${SITE_URL}/places/visited` },
  ];
}
