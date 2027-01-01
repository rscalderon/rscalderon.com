import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../_components/JsonLd';
import { aboutJsonLd, bio, fullName, shortName } from '@/lib/identity';
import { links } from '@/lib/links';
import { pageMetadata } from '@/lib/metadata';

export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata(
  `About ${fullName}`,
  `${fullName} is the Application Lead at OutRival. Before that: product and founding engineer, management consultant, and chief of staff.`,
  '/about',
);

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd()} />
      <Link href="/" className="rsc-underline relative pb-[3px] text-[14px] text-[var(--soft)]">
        {shortName}
      </Link>
      <h1 className="mb-9 mt-10 text-[30px] font-semibold tracking-[-0.034em]">About</h1>
      <p className="text-pretty leading-[1.65]">{bio}</p>
      <nav className="mt-9 flex flex-wrap gap-x-[22px] gap-y-3 text-[15px]">
        {links
          .filter((l) => l.href !== '/about')
          .map((l) => (
            <Link
              key={l.label}
              href={l.href}
              {...(!l.href.startsWith('/') && { target: '_blank', rel: 'me noopener noreferrer' })}
              className="rsc-underline relative pb-[3px]"
            >
              {l.label}
            </Link>
          ))}
      </nav>
    </>
  );
}
