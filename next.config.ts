import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Redirect the legacy /globe path to its new home so existing links survive.
  async redirects() {
    return [
      { source: '/globe', destination: '/places/visited', permanent: true },
      // Vercel serves the whole site at this address too, and search engines would see two copies.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'rscalderon-splash.vercel.app' }],
        destination: 'https://www.rscalderon.com/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Match every path EXCEPT Next.js build output (/_next/*).
        //
        // Content-hashed assets under /_next/static/* are already served with
        // `public, max-age=31536000, immutable` by Next.js, so they need no rule here —
        // a new deploy produces new hashed filenames, so a long cache is always safe.
        //
        // Everything else — HTML documents and the non-hashed files in /public — lives at
        // a STABLE URL. Caching those for a day would mask a fresh deploy: returning
        // visitors keep the stale HTML (which references stale chunks) until the cache
        // expires. `max-age=0, must-revalidate` makes the browser ask every time, so deploys are
        // picked up immediately, but lets browsers and crawlers skip the download when nothing
        // changed. `no-store` would forbid that, and the instant back button too.
        source: '/:path((?!_next/).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
