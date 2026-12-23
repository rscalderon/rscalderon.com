import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { getEssay, getEssays } from '@/lib/writing';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Without these the image would be drawn on request instead of at build time.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => getEssays().map(({ slug }) => ({ slug }));

const titleSize = (title: string) => (title.length > 100 ? 60 : title.length > 60 ? 76 : 88);

export default async function ShareImage({ params }: { params: Promise<{ slug: string }> }) {
  const essay = getEssay((await params).slug);
  if (!essay) notFound();

  const geist = await readFile(path.join(process.cwd(), 'assets/Geist-SemiBold.ttf'));
  // ImageResponse measures words without kerning but draws them with it, which leaves uneven
  // gaps between words. Renaming the kerning table makes it skip kerning in both.
  geist.write('xxxx', geist.indexOf('GPOS'), 'latin1');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: 80,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#fafaf9',
          fontFamily: 'Geist',
        }}
      >
        <div
          style={{
            color: '#1b1b19',
            fontSize: titleSize(essay.title),
            lineHeight: 1.1,
            letterSpacing: '-0.036em',
            textWrap: 'balance',
          }}
        >
          {essay.title}
        </div>
        <div style={{ color: '#66665f', fontSize: 32 }}>Rodrigo S. Calderon</div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Geist', data: geist, weight: 600 }] },
  );
}
