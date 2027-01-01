import { DESCRIPTION, FULL_NAME, SITE_URL } from '@/lib/site';
import { getEssays } from '@/lib/writing';

export const dynamic = 'force-static';

/** A plain-text guide to the site for AI tools: https://llmstxt.org */
export function GET() {
  const essays = getEssays().map((e) => `- [${e.title}](${SITE_URL}/writing/${e.slug}): ${e.summary}`);
  const text = `# ${FULL_NAME}

> ${DESCRIPTION}

- [About](${SITE_URL}/about): career, education and tech stack

## Writing

${essays.join('\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
