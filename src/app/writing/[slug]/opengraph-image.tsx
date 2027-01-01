import { notFound } from 'next/navigation';
import { shortName } from '@/lib/identity';
import { drawShareImage } from '@/lib/share-image';
import { getEssay, getEssays } from '@/lib/writing';

export { contentType, size } from '@/lib/share-image';

// Without these the image would be drawn on request instead of at build time.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => getEssays().map(({ slug }) => ({ slug }));

export default async function ShareImage({ params }: { params: Promise<{ slug: string }> }) {
  const essay = getEssay((await params).slug);
  if (!essay) notFound();

  return drawShareImage(essay.title, shortName);
}
