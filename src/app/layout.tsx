import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { DESCRIPTION, FULL_NAME, JOB_TITLE, NAME, SITE_URL } from '@/lib/site';
import SystemThemeSync from './_components/SystemThemeSync';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const dynamic = 'force-static';

const title = `${FULL_NAME} — ${JOB_TITLE} in Miami`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: DESCRIPTION,
  authors: [{ name: FULL_NAME, url: `${SITE_URL}/about` }],
  // No url or canonical here: pages without their own would claim to be the homepage.
  openGraph: { title, description: DESCRIPTION, siteName: NAME, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

// Runs before paint to set the theme class and avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem('rsc-theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SystemThemeSync />
        {children}
      </body>
    </html>
  );
}
