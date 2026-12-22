import { blogIndexPath, blogPostPath } from '@/config/blog';
import { pagePath, sitePages } from '@/config/pages';
import { servicePath } from '@/config/services';
import { isLocale, siteConfig } from '@/config/site';
import { postBySlug } from '@/content/blog/posts';
import { servicePageBySlug } from '@/content/services';
import { getDictionary } from '@/i18n/dictionaries';
import { blogIndexMarkdown, pageMarkdown, postMarkdown, servicePageMarkdown } from '@/lib/site/markdown';

const headers = (canonical: string, lang: string) => ({
  'Content-Type': 'text/markdown; charset=utf-8',
  'Content-Language': lang,
  'Cache-Control': 'private, no-cache',
  // Search engines should list the page itself.
  Link: `<${canonical}>; rel="canonical"`,
  Vary: 'Accept',
});

/**
 * Answers `/en/3d-printing.md`, `/en/blog.md` and `/en/blog/<slug>.md` (see next.config.js)
 * and requests that ask for Markdown (see proxy.ts).
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const [lang, first, second, ...rest] = (await params).path;
  if (!isLocale(lang) || rest.length > 0) return new Response('Not found\n', { status: 404 });

  const dict = await getDictionary(lang);

  // The blog index.
  if (first === 'blog' && !second) {
    return new Response(blogIndexMarkdown(lang, dict), {
      headers: headers(`${siteConfig.url}${blogIndexPath(lang)}`, lang),
    });
  }

  // One article.
  if (first === 'blog' && second) {
    const post = postBySlug(second);
    if (!post) return new Response('Not found\n', { status: 404 });
    return new Response(postMarkdown(lang, dict, post), {
      headers: headers(`${siteConfig.url}${blogPostPath(lang, post.slug)}`, lang),
    });
  }

  // A service page.
  const service = first ? servicePageBySlug(first) : undefined;
  if (service) {
    return new Response(servicePageMarkdown(lang, dict, service), {
      headers: headers(`${siteConfig.url}${servicePath(lang, service.slug)}`, lang),
    });
  }

  // A page of the site.
  const slug = first ?? '';
  const page = sitePages.find((candidate) => candidate.slug === slug);
  if (!page) return new Response('Not found\n', { status: 404 });

  return new Response(pageMarkdown(lang, dict, page.id), {
    headers: headers(`${siteConfig.url}${pagePath(lang, page.id)}`, lang),
  });
}
