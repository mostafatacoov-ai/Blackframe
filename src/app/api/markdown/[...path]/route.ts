import { pagePath, sitePages } from '@/config/pages';
import { isLocale, siteConfig } from '@/config/site';
import { getDictionary } from '@/i18n/dictionaries';
import { pageMarkdown } from '@/lib/site/markdown';

/** Answers `/en/3d-printing.md` (see next.config.js) and requests that ask for Markdown (see proxy.ts). */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const [lang, slug = '', ...rest] = (await params).path;
  const page = sitePages.find((candidate) => candidate.slug === slug);
  if (!isLocale(lang) || !page || rest.length > 0) return new Response('Not found\n', { status: 404 });

  return new Response(pageMarkdown(lang, await getDictionary(lang), page.id), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Language': lang,
      'Cache-Control': 'private, no-cache',
      // Search engines should list the page itself.
      Link: `<${siteConfig.url}${pagePath(lang, page.id)}>; rel="canonical"`,
      Vary: 'Accept',
    },
  });
}
