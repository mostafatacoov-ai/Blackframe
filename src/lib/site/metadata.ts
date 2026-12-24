import type { Metadata } from 'next';
import type { Dictionary } from '@/i18n/dictionaries';
import { blogIndexMarkdownPath, blogIndexPath, blogPostMarkdownPath, blogPostPath } from '@/config/blog';
import { markdownPath, pagePath, type PageId } from '@/config/pages';
import { serviceMarkdownPath, servicePath } from '@/config/services';
import { siteConfig, type Locale } from '@/config/site';
import type { Post } from '@/content/blog/posts';
import { servicePage, type ServiceId } from '@/content/services';

const ogAlternateLocale = (lang: Locale) => [lang === 'ar' ? 'en_US' : 'ar_SA'];

/** Title and description of a page, in its own language. */
export function pageTexts(dict: Dictionary, id: PageId): { title: string; description: string } {
  if (id === 'printing') return dict.printing_page.meta;
  if (id === 'offer') return dict.offer_page.meta;
  if (id === 'privacy') return dict.privacy.meta;
  return dict.meta;
}

/** 1200 × 630, shown when someone shares a link to the page. */
const SHARE_IMAGES: Record<PageId, string> = { home: 'home', printing: 'printing', offer: 'offer', privacy: 'home' };

export const shareImage = (lang: Locale, id: PageId | 'home' | 'offer' | 'printing'): string =>
  `/images/share/${SHARE_IMAGES[id as PageId] ?? 'home'}-${lang}.jpg`;

/** Everything in the `<head>` that search engines and chat apps read. */
export function pageMetadata(lang: Locale, dict: Dictionary, id: PageId): Metadata {
  const { title, description } = pageTexts(dict, id);
  const url = pagePath(lang, id);
  const image = { url: shareImage(lang, id), width: 1200, height: 630, alt: title };

  return {
    title,
    description,
    ...(id === 'home' && { keywords: dict.meta.keywords }),
    alternates: {
      canonical: url,
      languages: { en: pagePath('en', id), ar: pagePath('ar', id), 'x-default': pagePath('en', id) },
      types: { 'text/markdown': markdownPath(lang, id) },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: dict.meta.og_locale,
      alternateLocale: ogAlternateLocale(lang),
      type: 'website',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/** Everything in the `<head>` for a service page, which carries its own copy and share image. */
export function serviceMetadata(lang: Locale, dict: Dictionary, id: ServiceId): Metadata {
  const page = servicePage(id);
  if (!page) return {};
  const copy = page.copy[lang];
  const url = servicePath(lang, page.slug);
  const image = { url: shareImage(lang, page.cover), width: 1200, height: 630, alt: copy.title };

  return {
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: {
      canonical: url,
      languages: {
        en: servicePath('en', page.slug),
        ar: servicePath('ar', page.slug),
        'x-default': servicePath('en', page.slug),
      },
      types: { 'text/markdown': serviceMarkdownPath(lang, page.slug) },
    },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      url,
      siteName: siteConfig.name,
      locale: dict.meta.og_locale,
      alternateLocale: ogAlternateLocale(lang),
      type: 'website',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: copy.meta.title, description: copy.meta.description, images: [image] },
  };
}

/** Everything in the `<head>` for the blog index page. */
export function blogIndexMetadata(lang: Locale, dict: Dictionary): Metadata {
  const url = blogIndexPath(lang);
  const image = { url: shareImage(lang, 'home'), width: 1200, height: 630, alt: dict.blog.title };

  return {
    title: dict.blog.meta.title,
    description: dict.blog.meta.description,
    alternates: {
      canonical: url,
      languages: {
        en: blogIndexPath('en'),
        ar: blogIndexPath('ar'),
        'x-default': blogIndexPath('en'),
      },
      types: { 'text/markdown': blogIndexMarkdownPath(lang) },
    },
    openGraph: {
      title: dict.blog.meta.title,
      description: dict.blog.meta.description,
      url,
      siteName: siteConfig.name,
      locale: dict.meta.og_locale,
      alternateLocale: ogAlternateLocale(lang),
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.blog.meta.title,
      description: dict.blog.meta.description,
      images: [image],
    },
  };
}

/** Everything in the `<head>` for an individual blog article. */
export function blogPostMetadata(lang: Locale, dict: Dictionary, post: Post): Metadata {
  const copy = post.copy[lang];
  const url = blogPostPath(lang, post.slug);
  const image = { url: shareImage(lang, post.cover), width: 1200, height: 630, alt: copy.title };

  return {
    title: `${copy.title} | ${siteConfig.name}`,
    description: copy.description,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    alternates: {
      canonical: url,
      languages: {
        en: blogPostPath('en', post.slug),
        ar: blogPostPath('ar', post.slug),
        'x-default': blogPostPath('en', post.slug),
      },
      types: { 'text/markdown': blogPostMarkdownPath(lang, post.slug) },
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url,
      siteName: siteConfig.name,
      locale: dict.meta.og_locale,
      alternateLocale: ogAlternateLocale(lang),
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.updated,
      section: dict.blog.categories[post.category],
      authors: [siteConfig.url],
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: copy.title, description: copy.description, images: [image] },
  };
}
