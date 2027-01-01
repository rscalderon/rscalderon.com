import type { Metadata } from 'next';
import Link from 'next/link';
import GlobeExplorer from './GlobeExplorer';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: "Where I've been — Rodrigo S. Calderon",
  description: "An interactive globe of the places I've traveled to, and where I'm based.",
  alternates: { canonical: '/places/visited' },
};

export default function GlobePage() {
  return (
    <div className="relative flex h-[100lvh] flex-col items-center justify-center overflow-hidden p-8">
      <GlobeExplorer />
      <Link
        href="/"
        className="absolute bottom-8 flex justify-center gap-2 text-xs text-[var(--muted)] hover:underline hover:underline-offset-4"
      >
        Go to main page
      </Link>
    </div>
  );
}
