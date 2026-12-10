import type { MetadataRoute } from 'next';
import { pagePath, sitePages } from '@/config/pages';
import { locales, siteConfig } from '@/config/site';
import { shareImage } from '@/lib/site/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitePages.flatMap(({ id, updated }) => {
    const url = (lang: (typeof locales)[number]) => `${siteConfig.url}${pagePath(lang, id)}`;
    return locales.map((lang) => ({
      url: url(lang),
      lastModified: updated,
      alternates: { languages: { en: url('en'), ar: url('ar'), 'x-default': url('en') } },
      images: [`${siteConfig.url}${shareImage(lang, id)}`],
    }));
  });
}
