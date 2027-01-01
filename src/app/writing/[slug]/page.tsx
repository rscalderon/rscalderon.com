import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../_components/JsonLd';
import { FULL_NAME, NAME, essaySchema, feedLink } from '@/lib/site';
import { formatDate, getEssay, getEssays } from '@/lib/writing';
import EssayBody from '../_components/EssayBody';
import { contentType, size } from './opengraph-image';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const generateStaticParams = () => getEssays().map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const essay = getEssay((await params).slug);
  if (!essay) notFound();

  const title = `${essay.title} — Rodrigo S. Calderon`;
  const description = essay.summary;
  const url = `/writing/${essay.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url, types: feedLink },
    openGraph: {
      title: essay.title,
      description,
      url,
      type: 'article',
      publishedTime: essay.date,
      authors: [FULL_NAME],
      // Next would find opengraph-image.tsx by itself, but without this essay's alt text.
      images: [{ url: `${url}/opengraph-image`, ...size, type: contentType, alt: essay.title }],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function EssayPage({ params }: Props) {
  const essay = getEssay((await params).slug);
  if (!essay) notFound();

  const link = 'rsc-underline relative pb-[3px]';

  return (
    <>
      <JsonLd data={essaySchema(essay)} />
      <Link href="/writing" className={`${link} text-[14px] text-[var(--soft)]`}>
        Writing
      </Link>
      <h1 className="mb-3.5 mt-11 text-balance text-[clamp(29px,6vw,40px)] font-semibold leading-[1.1] tracking-[-0.036em]">
        {essay.title}
      </h1>
      <p className="mb-11 text-[14px] text-[var(--soft)]">
        By{' '}
        <Link href="/about" rel="author" className={link}>
          {NAME}
        </Link>
        , <time dateTime={essay.date}>{formatDate(essay.date)}</time>, {essay.minutes} min read
      </p>
      <EssayBody markdown={essay.body} />
      <footer className="mt-[72px] flex justify-between gap-4 border-t border-[var(--line)] pt-5 text-[14px] text-[var(--soft)]">
        <Link href="/" className={link}>
          Rodrigo S. Calderon
        </Link>
        <Link href="/writing" className={link}>
          All writing
        </Link>
      </footer>
    </>
  );
}
