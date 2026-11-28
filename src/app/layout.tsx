import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Sofia_Sans, Sofia_Sans_Condensed } from 'next/font/google';
import { Providers } from '@/components/providers';
import { cn } from '@/lib/utils';
import './globals.css';

const display = Sofia_Sans_Condensed({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = Sofia_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://groundmap.vercel.app'),
  title: { default: 'Groundmap: know the ground before you build', template: '%s | Groundmap' },
  description: 'Search any programming concept, see what to learn first in order, and open the official doc for every step.',
  openGraph: { siteName: 'Groundmap', type: 'website' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f6f2' },
    { media: '(prefers-color-scheme: dark)', color: '#11161c' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={cn(display.variable, sans.variable, mono.variable)}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only rounded-md bg-ink px-3 py-2 text-paper focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-[500]"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
