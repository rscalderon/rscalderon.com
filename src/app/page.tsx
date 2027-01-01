import type { Metadata } from 'next';
import Link from 'next/link';
import CommandLayer from './_components/CommandLayer';
import JsonLd from './_components/JsonLd';
import { description, homeJsonLd, intro, shortName } from '@/lib/identity';
import { links } from '@/lib/links';
import { pageMetadata } from '@/lib/metadata';

export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata(`${shortName} — Full-Stack AI Engineer in Miami`, description, '/');

export default function Home() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-[18px] px-8 py-16 text-center">
      <JsonLd data={homeJsonLd()} />
      <p className="rsc-rise text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]" style={{ animationDelay: '0.05s' }}>
        Miami
      </p>
      <h1
        className="rsc-rise text-[clamp(30px,5vw,46px)] font-semibold tracking-[-0.038em] leading-[1.02]"
        style={{ animationDelay: '0.14s' }}
      >
        {shortName}
      </h1>
      <p className="rsc-rise max-w-[380px] text-base text-[var(--muted)]" style={{ animationDelay: '0.27s' }}>
        Full-Stack AI Engineer
      </p>
      <p
        className="rsc-rise max-w-[460px] text-pretty text-[15px] leading-[1.6] text-[var(--soft)]"
        style={{ animationDelay: '0.4s' }}
      >
        {intro}
      </p>
      <div className="rsc-fade h-px w-9 bg-[var(--line)]" style={{ animationDelay: '0.5s' }} />
      <nav className="rsc-rise flex flex-wrap justify-center gap-x-[22px] gap-y-2 max-[360px]:gap-x-4" style={{ animationDelay: '0.6s' }}>
        {links.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            // Pages on this site open in the same tab.
            {...(!l.href.startsWith('/') && { target: '_blank', rel: 'noopener noreferrer' })}
            className="rsc-underline relative pb-[3px] text-[15px] text-[var(--fg)]"
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <CommandLayer />
    </main>
  );
}
