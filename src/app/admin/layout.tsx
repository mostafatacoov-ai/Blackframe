import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from 'next/font/google';
import './admin.css';

// No automatic fallback: it is Arial, which would catch Arabic text before the Arabic font gets a chance.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap', adjustFontFallback: false });
const grotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
  adjustFontFallback: false,
});
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Black Frame CRM', template: '%s · Black Frame CRM' },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: '#0a0a0d', colorScheme: 'dark' };

// Everything here depends on who is signed in: never prerender, never cache.
export const dynamic = 'force-dynamic';

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${inter.variable} ${grotesk.variable} ${arabic.variable}`}>
      <body className="min-h-screen text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
