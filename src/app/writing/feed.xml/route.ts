import { FULL_NAME, SITE_URL } from '@/lib/site';
import { getEssays } from '@/lib/writing';

export const dynamic = 'force-static';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
  const items = getEssays().map(({ slug, title, summary, date }) => {
    const url = `${SITE_URL}/writing/${slug}`;
    return `<item><title>${escape(title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(date).toUTCString()}</pubDate><description>${escape(summary)}</description></item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Writing by ${FULL_NAME}</title>
<link>${SITE_URL}/writing</link>
<atom:link href="${SITE_URL}/writing/feed.xml" rel="self" type="application/rss+xml"/>
<description>Essays on AI and software engineering.</description>
<language>en</language>
${items.join('\n')}
</channel></rss>
`;
  return new Response(feed, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
