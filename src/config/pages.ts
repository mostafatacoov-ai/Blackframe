import { offer24, type Locale } from './site';

/**
 * The public pages, each in English and Arabic. The sitemap, the language links, the Markdown versions
 * and llms.txt are all made from this list.
 */
export interface SitePage {
  id: PageId;
  /** What comes after the language in the address. */
  slug: string;
  /** When the content last changed. Update it with the content: search engines compare it. */
  updated: string;
}

export type PageId = 'home' | 'printing' | 'offer' | 'privacy';

const ALL: SitePage[] = [
  { id: 'home', slug: '', updated: '2026-12-10' },
  { id: 'printing', slug: '3d-printing', updated: '2026-12-10' },
  { id: 'offer', slug: 'website-in-24-hours', updated: '2026-12-10' },
  { id: 'privacy', slug: 'privacy', updated: '2026-12-10' },
];

export const sitePages = ALL.filter((page) => page.id !== 'offer' || offer24.enabled);

export const sitePage = (id: PageId): SitePage => ALL.find((page) => page.id === id) ?? ALL[0];

/** For example `/ar/3d-printing`. */
export const pagePath = (lang: Locale, id: PageId): string => {
  const { slug } = sitePage(id);
  return slug ? `/${lang}/${slug}` : `/${lang}`;
};

/** The same page as plain Markdown, for AI assistants. */
export const markdownPath = (lang: Locale, id: PageId): string => `${pagePath(lang, id)}.md`;
