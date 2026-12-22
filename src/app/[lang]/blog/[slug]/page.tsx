import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { ArticleBody } from '@/components/blog/ArticleBody';
import { formatDate } from '@/components/blog/ArticleCard';
import { Faq } from '@/components/sections/Faq';
import { JsonLd } from '@/components/ui/JsonLd';
import { blogIndexPath, blogPostPath } from '@/config/blog';
import { pagePath } from '@/config/pages';
import { locales, resolveLocale, siteConfig } from '@/config/site';
import { postBySlug, posts } from '@/content/blog/posts';
import { getDictionary } from '@/i18n/dictionaries';
import { articleGraph } from '@/lib/site/json-ld';
import { shareImage } from '@/lib/site/metadata';

type Params = Promise<{ lang: string; slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => posts.map((post) => ({ lang, slug: post.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = resolveLocale(rawLang);
  const post = postBySlug(slug);
  if (!post) return {};
  const copy = post.copy[lang];
  const url = blogPostPath(lang, post.slug);
  const image = { url: shareImage(lang, post.cover), width: 1200, height: 630, alt: copy.title };

  return {
    title: `${copy.title} | ${siteConfig.name}`,
    description: copy.description,
    alternates: {
      canonical: url,
      languages: {
        en: blogPostPath('en', post.slug),
        ar: blogPostPath('ar', post.slug),
        'x-default': blogPostPath('en', post.slug),
      },
      types: { 'text/markdown': `${url}.md` },
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url,
      siteName: siteConfig.name,
      locale: lang === 'ar' ? 'ar_SA' : 'en_US',
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.updated,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: copy.title, description: copy.description, images: [image] },
  };
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { lang: rawLang, slug } = await params;
  const lang = resolveLocale(rawLang);
  const post = postBySlug(slug);
  if (!post) notFound();

  const dict = await getDictionary(lang);
  const copy = post.copy[lang];
  const blog = dict.blog;

  return (
    <>
      <article className="container-x pb-20 pt-32 lg:pt-36">
        <JsonLd data={articleGraph(lang, dict, post)} />

        {/* Home / Blog / article: the same markup as the Breadcrumb component, one level deeper. */}
        <nav aria-label={`${dict.common.home} / ${blog.crumb}`} className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-zinc-400">
            <li>
              <Link href={`/${lang}`} className="inline-block py-1.5 transition-colors hover:text-white">
                {dict.common.home}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-zinc-600 rtl:rotate-180" />
            </li>
            <li>
              <Link href={blogIndexPath(lang)} className="inline-block py-1.5 transition-colors hover:text-white">
                {blog.crumb}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-zinc-600 rtl:rotate-180" />
            </li>
            <li aria-current="page" className="text-zinc-200">
              {copy.title}
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400">
            <span className="chip border-white/15 bg-white/[0.04] text-zinc-300">{blog.categories[post.category]}</span>
            <time dateTime={post.date}>{formatDate(lang, post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{blog.min_read.replace('{minutes}', String(post.minutes))}</span>
          </div>
          <h1 className="heading-lg mt-6 text-balance">{copy.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-zinc-300">{copy.intro}</p>
        </header>

        <ArticleBody blocks={copy.blocks} />

        <section className="mt-16 max-w-3xl rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-9">
          <p className="eyebrow">{blog.cta_eyebrow}</p>
          <h2 className="mt-4 font-display text-2xl font-semibold text-white">{copy.cta.title}</h2>
          <p className="mt-4 leading-relaxed text-zinc-300">{copy.cta.text}</p>
          <Link
            href={`${pagePath(lang, copy.cta.page)}${copy.cta.anchor ? `#${copy.cta.anchor}` : ''}`}
            className="btn-primary mt-7"
          >
            {copy.cta.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </section>

        <section className="mt-14 max-w-3xl">
          <h2 className="font-display text-xl font-semibold text-white">{blog.related}</h2>
          <ul className="mt-5 space-y-3">
            {copy.links.map((link) => {
              const href = link.page ? pagePath(lang, link.page) : link.post ? blogPostPath(lang, link.post) : null;
              if (!href) return null;
              return (
                <li key={link.label}>
                  <Link
                    href={href}
                    className="inline-flex items-center gap-2 py-1 text-zinc-300 transition-colors hover:text-brand-accent"
                  >
                    {link.label}
                    <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-10 text-sm text-zinc-400">
            <Link href={blogIndexPath(lang)} className="transition-colors hover:text-white">
              {blog.all}
            </Link>
          </p>
        </section>
      </article>

      {copy.faq.length > 0 && <Faq eyebrow={blog.eyebrow} title={blog.faq_title} questions={copy.faq} />}
    </>
  );
}
