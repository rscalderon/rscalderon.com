import { MetadataRoute } from 'next';
import { getEssays } from '@/lib/writing';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rscalderon.com';
  const lastModified = new Date();

  return [
    { url: baseUrl, lastModified, changeFrequency: 'monthly', priority: 1 },
    { url: `${baseUrl}/contact-info`, lastModified, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${baseUrl}/places/visited`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/writing`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    ...getEssays().map(({ slug, date }) => ({
      url: `${baseUrl}/writing/${slug}`,
      lastModified: new Date(date),
      changeFrequency: 'yearly' as const,
      priority: 0.7,
    })),
  ];
}
