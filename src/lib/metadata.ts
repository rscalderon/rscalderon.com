import type { Metadata } from 'next';
import { shortName } from './identity';
import { contentType, size } from './share-image';

/**
 * Metadata for a page that uses the site's share image. Next replaces a parent's openGraph
 * instead of merging it, so each page has to give all of it, image included.
 */
export const pageMetadata = (title: string, description: string, url: string): Metadata => ({
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    type: 'website',
    images: [{ url: '/opengraph-image', ...size, type: contentType, alt: shortName }],
  },
});
