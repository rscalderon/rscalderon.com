import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The old Vercel address served a full copy of the site. `value` is a regex matched against the whole host.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'rscalderon-splash\\.vercel\\.app' }],
        destination: 'https://www.rscalderon.com/:path*',
        permanent: true,
      },
      // Redirect the legacy /globe path to its new home so existing links survive.
      { source: '/globe', destination: '/places/visited', permanent: true },
    ];
  },
  // Don't add a long max-age to stable URLs (HTML, files in /public): visitors would keep the
  // old version after a deploy. Vercel's default already makes browsers check every time.
};

export default nextConfig;
