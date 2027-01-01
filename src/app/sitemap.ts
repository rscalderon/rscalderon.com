import { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/identity';
import { getEssays } from '@/lib/writing';

// lastModified is only given where it is true: a wrong date teaches crawlers to ignore all of them.
export default function sitemap(): MetadataRoute.Sitemap {
  const essays = getEssays();

  return [
    { url: siteUrl },
    { url: `${siteUrl}/about` },
    { url: `${siteUrl}/places/visited` },
    { url: `${siteUrl}/writing`, lastModified: essays[0]?.date },
    ...essays.map(({ slug, date }) => ({ url: `${siteUrl}/writing/${slug}`, lastModified: date })),
  ];
}
