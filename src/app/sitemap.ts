import type { MetadataRoute } from 'next';
import { blogIndexPath, blogPostPath } from '@/config/blog';
import { pagePath, sitePages } from '@/config/pages';
import { servicePath } from '@/config/services';
import { locales, siteConfig } from '@/config/site';
import { servicePages } from '@/content/services';
import { posts } from '@/content/blog/posts';
import { shareImage } from '@/lib/site/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = sitePages.flatMap(({ id, updated }) => {
    const url = (lang: (typeof locales)[number]) => `${siteConfig.url}${pagePath(lang, id)}`;
    return locales.map((lang) => ({
      url: url(lang),
      lastModified: updated,
      alternates: { languages: { en: url('en'), ar: url('ar'), 'x-default': url('en') } },
      images: [`${siteConfig.url}${shareImage(lang, id)}`],
    }));
  });

  const blogIndex = locales.map((lang) => {
    const url = (l: (typeof locales)[number]) => `${siteConfig.url}${blogIndexPath(l)}`;
    const newest = posts.reduce((latest, post) => (post.updated > latest ? post.updated : latest), '');
    return {
      url: url(lang),
      lastModified: newest,
      alternates: { languages: { en: url('en'), ar: url('ar'), 'x-default': url('en') } },
      images: [`${siteConfig.url}${shareImage(lang, 'home')}`],
    };
  });

  const articles = posts.flatMap((post) =>
    locales.map((lang) => {
      const url = (l: (typeof locales)[number]) => `${siteConfig.url}${blogPostPath(l, post.slug)}`;
      return {
        url: url(lang),
        lastModified: post.updated,
        alternates: { languages: { en: url('en'), ar: url('ar'), 'x-default': url('en') } },
        images: [`${siteConfig.url}${shareImage(lang, post.cover)}`],
      };
    })
  );

  const services = servicePages.flatMap((service) =>
    locales.map((lang) => {
      const url = (l: (typeof locales)[number]) => `${siteConfig.url}${servicePath(l, service.slug)}`;
      return {
        url: url(lang),
        lastModified: service.updated,
        alternates: { languages: { en: url('en'), ar: url('ar'), 'x-default': url('en') } },
        images: [`${siteConfig.url}${shareImage(lang, service.cover)}`],
      };
    })
  );

  return [...pages, ...services, ...blogIndex, ...articles];
}
