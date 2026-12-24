import type { Locale } from './site';

/** A service page lives under the language: /en/website-design. */
export const servicePath = (lang: Locale, slug: string): string => `/${lang}/${slug}`;

export const serviceMarkdownPath = (lang: Locale, slug: string): string => `${servicePath(lang, slug)}.md`;

/** Maps dictionary service item IDs (in en.json/ar.json) to their dedicated service page slug. */
export const SERVICE_SLUGS_BY_KEY: Record<string, string> = {
  website: 'website-design',
  ecommerce: 'ecommerce-website',
  webapp: 'web-app-development',
  mobile: 'mobile-app-development',
  uiux: 'ui-ux-design',
  support: 'hosting-and-support',
};
