import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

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
  weight: ['400', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Page not found | Black Frame',
  robots: { index: false },
};

const MESSAGES = [
  {
    lang: 'en',
    dir: 'ltr',
    title: "This page doesn't exist",
    text: 'The address may be misspelled, or the page has moved.',
    home: 'Go to the home page',
  },
  {
    lang: 'ar',
    dir: 'rtl',
    title: 'هذه الصفحة غير موجودة',
    text: 'قد يكون في العنوان خطأ، أو أن الصفحة نُقلت.',
    home: 'إلى الصفحة الرئيسية',
  },
] as const;

/** For every address that matches nothing. It doesn't know the visitor's language, so it uses both. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} ${arabic.variable}`}>
      <body className="min-h-screen bg-background text-zinc-100 antialiased">
        <main className="container-x grid min-h-screen content-center gap-12 py-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Black Frame" width={380} height={391} className="h-16 w-auto" />
          <div className="grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-2">
            {MESSAGES.map((message) => (
              <section key={message.lang} lang={message.lang} dir={message.dir} className="bg-background p-8 sm:p-12">
                {message.lang === 'en' ? (
                  <h1 className="heading-lg lg:text-4xl">{message.title}</h1>
                ) : (
                  <h2 className="heading-lg lg:text-4xl">{message.title}</h2>
                )}
                <p className="mt-4 text-lg leading-relaxed text-zinc-400">{message.text}</p>
                <a href={`/${message.lang}`} className="btn-primary mt-8">
                  {message.home}
                </a>
              </section>
            ))}
          </div>
        </main>
      </body>
    </html>
  );
}
