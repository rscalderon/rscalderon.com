import { notFound } from 'next/navigation';
import { shareImage } from '@/lib/shareImage';
import { getEssay, getEssays } from '@/lib/writing';

export { contentType, size } from '@/lib/shareImage';

// Without these the image would be drawn on request instead of at build time.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => getEssays().map(({ slug }) => ({ slug }));

export default async function ShareImage({ params }: { params: Promise<{ slug: string }> }) {
  const essay = getEssay((await params).slug);
  if (!essay) notFound();
  return shareImage(essay.title);
}
