import type { Locale } from './site';

/** A service page lives under the language: /en/website-design. */
export const servicePath = (lang: Locale, slug: string): string => `/${lang}/${slug}`;

export const serviceMarkdownPath = (lang: Locale, slug: string): string => `${servicePath(lang, slug)}.md`;
