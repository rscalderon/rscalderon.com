// @vitest-environment node
import {
  getRedirectUrl,
  unstable_getResponseFromNextConfig,
} from 'next/experimental/testing/server';
import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';

const request = (url: string) => unstable_getResponseFromNextConfig({ url, nextConfig });

describe('old Vercel host', () => {
  it.each(['/', '/writing/cut-your-github-actions-bill'])(
    'permanently redirects %s to the same path',
    async (path) => {
      const response = await request(`https://rscalderon-splash.vercel.app${path}`);
      expect(response.status).toBe(308);
      expect(getRedirectUrl(response)).toBe(`https://www.rscalderon.com${path}`);
    },
  );

  it.each([
    'https://www.rscalderon.com',
    'http://localhost:3000',
    'https://rscalderon-splash-git-dev-rscalderon.vercel.app',
    'https://rscalderon-splash-vercel.app',
    'https://rscalderon-splashxvercel.app',
  ])('leaves %s alone', async (host) => {
    expect((await request(`${host}/writing`)).status).toBe(200);
  });
});
