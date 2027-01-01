import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const headingSize = (text: string) => (text.length > 100 ? 60 : text.length > 60 ? 76 : 88);

/** The image shown when a page is shared: a large heading, with a small line at the bottom. */
export async function drawShareImage(heading: string, footer: string) {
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
            fontSize: headingSize(heading),
            lineHeight: 1.1,
            letterSpacing: '-0.036em',
            textWrap: 'balance',
          }}
        >
          {heading}
        </div>
        <div style={{ color: '#66665f', fontSize: 32 }}>{footer}</div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Geist', data: geist, weight: 600 }] },
  );
}
