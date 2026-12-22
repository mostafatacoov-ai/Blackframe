import type { Locale } from './site';

/** The blog lives under the language: /en/blog and /en/blog/<slug>. */
export const blogIndexPath = (lang: Locale): string => `/${lang}/blog`;

export const blogPostPath = (lang: Locale, slug: string): string => `/${lang}/blog/${slug}`;

/** The same article as plain Markdown, for AI assistants (see next.config.js). */
export const blogPostMarkdownPath = (lang: Locale, slug: string): string => `${blogPostPath(lang, slug)}.md`;

export const blogIndexMarkdownPath = (lang: Locale): string => `${blogIndexPath(lang)}.md`;
