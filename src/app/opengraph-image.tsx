import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE } from '@/content/site';

export const alt = `${SITE.name} in large cream lettering on a black background`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const FONT_FAMILY = 'Geist Mono';

export default async function OpenGraphImage() {
  const [font, theme] = await Promise.all([
    // Geist 1.4.2 (SIL OFL); vendored so prerendering needs no remote font.
    readFile(join(process.cwd(), 'src/app/geist-mono-bold.ttf')),
    readFile(join(process.cwd(), 'src/styles/globals.css'), 'utf8'),
  ]);
  // ImageResponse cannot resolve CSS variables; read the dark theme's actual colors.
  const background = theme.match(/--color-surface:\s*light-dark\([^,]+,\s*(#[\da-f]+)\)/i)?.[1];
  const foreground = theme.match(/--color-ink:\s*light-dark\([^,]+,\s*(#[\da-f]+)\)/i)?.[1];
  if (!background || !foreground) {
    throw new Error('Could not resolve the dark theme palette for the Open Graph image');
  }

  const names = SITE.name.split(' ');
  const lastName = names.pop();

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          padding: '0 84px',
          backgroundColor: background,
          color: foreground,
          fontFamily: FONT_FAMILY,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: '-0.045em',
        }}
      >
        <div style={{ fontSize: 144 }}>{names.join(' ')}</div>
        <div style={{ alignSelf: 'flex-end', fontSize: 200 }}>{lastName}</div>
      </div>
    ),
    { ...size, fonts: [{ name: FONT_FAMILY, data: font, weight: 700 }] },
  );
}
