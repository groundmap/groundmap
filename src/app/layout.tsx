import type { Metadata, Viewport } from 'next';
import { Atkinson_Hyperlegible_Mono, Host_Grotesk, Newsreader } from 'next/font/google';
import { Providers } from '@/components/providers';
import { cn } from '@/lib/utils';
import './globals.css';

const display = Newsreader({ subsets: ['latin'], axes: ['opsz'], variable: '--font-display', display: 'swap' });
const sans = Host_Grotesk({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = Atkinson_Hyperlegible_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://groundmap.vercel.app'),
  title: { default: 'Groundmap: official docs, and what to learn first', template: '%s | Groundmap' },
  description: 'Find the official docs for any technology, and see the order to learn any concept, with every step linked to its source.',
  openGraph: { siteName: 'Groundmap', type: 'website' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f9f8f6' },
    { media: '(prefers-color-scheme: dark)', color: '#16130f' },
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
