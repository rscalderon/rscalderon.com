import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../_components/JsonLd';
import { knowledge } from '@/lib/ask/knowledge';
import { links } from '@/lib/links';
import { DESCRIPTION, FULL_NAME, JOB_TITLE, NAME, aboutSchema, feedLink, siteImage } from '@/lib/site';

export const dynamic = 'force-static';

const title = `About ${FULL_NAME} — ${JOB_TITLE}`;

export const metadata: Metadata = {
  title,
  description: DESCRIPTION,
  alternates: { canonical: '/about', types: feedLink },
  openGraph: { title, description: DESCRIPTION, url: '/about', type: 'profile', images: siteImage },
};

// The text comes from the terminal's answers, which search engines can't see there.
const sections: { heading: string; ids: string[] }[] = [
  { heading: 'What I do', ids: ['role', 'ai'] },
  { heading: 'Career', ids: ['background', 'current', 'tatem', 'aria', 'codesmith', 'consulting'] },
  { heading: 'Education', ids: ['education'] },
  { heading: 'Tech stack', ids: ['skills'] },
];

function answer(id: string): string {
  const found = knowledge.find((entry) => entry.id === id)?.answer;
  if (typeof found !== 'string') throw new Error(`/about needs a plain text answer for "${id}"`);
  return found;
}

export default function AboutPage() {
  const link = 'rsc-underline relative pb-[3px]';

  return (
    <main className="mx-auto max-w-[686px] px-6 pb-[120px] pt-[72px] leading-[normal] max-[480px]:px-5 max-[480px]:pb-[88px] max-[480px]:pt-11">
      <JsonLd data={aboutSchema()} />
      <Link href="/" className={`${link} text-[14px] text-[var(--soft)]`}>
        {NAME}
      </Link>
      <h1 className="mb-9 mt-10 text-[30px] font-semibold tracking-[-0.034em]">{FULL_NAME}</h1>
      <div className="essay">
        <p>{answer('about')}</p>
        {sections.flatMap(({ heading, ids }) => [
          <h2 key={heading}>{heading}</h2>,
          ...ids.map((id) => <p key={id}>{answer(id)}</p>),
        ])}
      </div>
      <footer className="mt-[72px] flex gap-[22px] border-t border-[var(--line)] pt-5 text-[14px] text-[var(--soft)]">
        {links
          .filter((l) => l.href !== '/about')
          .map((l) => (
            <Link key={l.label} href={l.href} className={link} {...(!l.href.startsWith('/') && { rel: 'me' })}>
              {l.label}
            </Link>
          ))}
      </footer>
    </main>
  );
}
