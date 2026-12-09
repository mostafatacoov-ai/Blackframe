import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk, IBM_Plex_Sans_Arabic } from 'next/font/google';
import '../globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp';
import { RevealObserver } from '@/components/ui/RevealObserver';
import { getDictionary } from '@/i18n/dictionaries';
import { defaultLocale, isLocale, locales, siteConfig, type Locale } from '@/config/site';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

const resolveLocale = (lang: string): Locale => (isLocale(lang) ? lang : defaultLocale);

export async function generateMetadata({ params }: { params: { lang: string } }): Promise<Metadata> {
  const lang = resolveLocale(params.lang);
  const dict = await getDictionary(lang);

  return {
    metadataBase: new URL(siteConfig.url),
    title: dict.meta.title,
    description: dict.meta.description,
    keywords: dict.meta.keywords,
    alternates: {
      canonical: `/${lang}`,
      languages: { en: '/en', ar: '/ar', 'x-default': '/en' },
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      url: `/${lang}`,
      siteName: siteConfig.name,
      locale: dict.meta.og_locale,
      type: 'website',
      images: [{ url: '/images/studio.jpg', width: 1024, height: 558, alt: siteConfig.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.title,
      description: dict.meta.description,
      images: ['/images/studio.jpg'],
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#07070a',
  colorScheme: 'dark',
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: string };
}) {
  const lang = resolveLocale(params.lang);
  const dict = await getDictionary(lang);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={lang} dir={dir} className={`${inter.variable} ${grotesk.variable} ${arabic.variable}`}>
      <body className="min-h-screen bg-background text-zinc-100 antialiased">
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-black"
        >
          {dict.common.skip}
        </a>
        <Navbar lang={lang} nav={dict.navbar} common={dict.common} />
        <main id="main">{children}</main>
        <Footer lang={lang} dict={dict.footer} nav={dict.navbar} services={dict.services.items} />
        <FloatingWhatsApp label={dict.common.whatsapp} message={dict.common.whatsapp_message} />
        <RevealObserver />
      </body>
    </html>
  );
}
