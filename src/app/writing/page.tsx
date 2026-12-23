import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDate, getEssays } from '@/lib/writing';

export const dynamic = 'force-static';

const title = 'Writing — Rodrigo S. Calderon';
const description = 'Essays by Rodrigo S. Calderon.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/writing' },
  openGraph: { title, description, url: '/writing', type: 'website' },
};

export default function WritingPage() {
  return (
    <>
      <Link href="/" className="rsc-underline relative pb-[3px] text-[14px] text-[var(--soft)]">
        Rodrigo S. Calderon
      </Link>
      <h1 className="mb-9 mt-10 text-[30px] font-semibold tracking-[-0.034em]">Writing</h1>
      <ul>
        {getEssays().map(({ slug, title, date }) => (
          <li key={slug}>
            <Link
              href={`/writing/${slug}`}
              className="flex items-baseline justify-between gap-7 py-[13px] leading-[1.4] max-[480px]:flex-col max-[480px]:gap-0.5"
            >
              <span>{title}</span>
              <time dateTime={date} className="flex-none text-[14px] text-[var(--soft)]">
                {formatDate(date)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
