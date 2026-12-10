import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

/**
 * The CRM isn't listed here: it sends `noindex`, which crawlers can only see if they may open the page,
 * and this file is public.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
      // https://contentsignals.org: may be used in search results and in the answers of AI assistants.
      other: { 'Content-Signal': 'search=yes, ai-input=yes' },
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
