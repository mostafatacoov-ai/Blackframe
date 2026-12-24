import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, BookOpen, ChevronRight, Clock } from 'lucide-react';
import { ArticleBody, headingAnchor } from '@/components/blog/ArticleBody';
import { formatDate } from '@/components/blog/ArticleCard';
import { Faq } from '@/components/sections/Faq';
import { ArticleVisual } from '@/components/ui/ArticleVisual';
import { JsonLd } from '@/components/ui/JsonLd';
import { blogIndexPath, blogPostPath } from '@/config/blog';
import { pagePath } from '@/config/pages';
import { locales, resolveLocale } from '@/config/site';
import { postBySlug, posts } from '@/content/blog/posts';
import { getDictionary } from '@/i18n/dictionaries';
import { articleGraph } from '@/lib/site/json-ld';
import { blogPostMetadata } from '@/lib/site/metadata';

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
  return blogPostMetadata(lang, await getDictionary(lang), post);
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { lang: rawLang, slug } = await params;
  const lang = resolveLocale(rawLang);
  const post = postBySlug(slug);
  if (!post) notFound();

  const dict = await getDictionary(lang);
  const copy = post.copy[lang];
  const blog = dict.blog;
  const toc = copy.blocks
    .map((block, index) => (block.type === 'h2' ? { id: headingAnchor(index), text: block.text } : null))
    .filter((entry): entry is { id: string; text: string } => entry !== null);

  const ctaHref = `${pagePath(lang, copy.cta.page)}${copy.cta.anchor ? `#${copy.cta.anchor}` : ''}`;

  return (
    <>
      <JsonLd data={articleGraph(lang, dict, post)} />

      <article>
        {/* Studio Editorial Hero */}
        <header className="relative isolate overflow-hidden pb-14 pt-32 lg:pb-16 lg:pt-36">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="bg-grid mask-radial absolute inset-0 opacity-60" />
            <div className="absolute inset-0 bg-[radial-gradient(620px_380px_at_30%_10%,rgba(245,158,11,0.1),transparent_70%),radial-gradient(500px_340px_at_82%_85%,rgba(56,189,248,0.08),transparent_70%)]" />
          </div>

          <div className="container-x">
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

            <div className="max-w-4xl">
              <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400">
                <span className="chip border-amber-500/35 bg-amber-500/10 text-amber-300">
                  {blog.categories[post.category]}
                </span>
                <time dateTime={post.date}>{formatDate(lang, post.date)}</time>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5 text-zinc-400" />
                  {blog.min_read.replace('{minutes}', String(post.minutes))}
                </span>
              </div>

              <h1 className="heading-lg mt-6 text-balance xl:text-[3.2rem]">{copy.title}</h1>
              <p className="mt-6 max-w-3xl text-lg leading-relaxed text-zinc-300">{copy.intro}</p>
            </div>

            {/* Bespoke content-specific article visual */}
            <div className="mt-10 max-w-5xl">
              <ArticleVisual slug={post.slug} category={post.category} />
            </div>
          </div>
        </header>

        {/* Two-column editorial body + sticky table of contents */}
        <div className="border-t border-white/[0.06] py-16 lg:py-20">
          <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-8">
              <ArticleBody blocks={copy.blocks} />

              {/* Gradient-ring closing CTA card */}
              <section className="gradient-ring mt-16 max-w-3xl rounded-3xl p-8 sm:p-10">
                <p className="eyebrow">{blog.cta_eyebrow}</p>
                <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">{copy.cta.title}</h2>
                <p className="mt-4 leading-relaxed text-zinc-300">{copy.cta.text}</p>
                <Link href={ctaHref} className="btn-primary group mt-7">
                  {copy.cta.label}
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </Link>
              </section>
            </div>

            {/* Sticky Desktop Sidebar: On this page + Related links */}
            <aside className="lg:col-span-4">
              <div className="space-y-6 lg:sticky lg:top-28">
                {toc.length > 0 && (
                  <nav aria-label={blog.toc_title} className="card p-6">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                      <BookOpen aria-hidden="true" className="h-3.5 w-3.5 text-brand-accent" />
                      {blog.toc_title}
                    </p>
                    <ol className="mt-4 space-y-2.5 text-sm">
                      {toc.map((entry, idx) => (
                        <li key={entry.id}>
                          <a
                            href={`#${entry.id}`}
                            className="flex items-baseline gap-2.5 py-0.5 text-zinc-300 transition-colors hover:text-brand-accent"
                          >
                            <span aria-hidden="true" className="font-mono text-[11px] text-zinc-500">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{entry.text}</span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}

                <div className="card p-6">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">{blog.related}</h2>
                  <ul className="mt-4 space-y-3 text-sm">
                    {copy.links.map((link) => {
                      const href = link.page ? pagePath(lang, link.page) : link.post ? blogPostPath(lang, link.post) : null;
                      if (!href) return null;
                      return (
                        <li key={link.label}>
                          <Link
                            href={href}
                            className="group inline-flex items-start gap-2 py-0.5 text-zinc-300 transition-colors hover:text-brand-accent"
                          >
                            <ArrowRight
                              aria-hidden="true"
                              className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                            />
                            <span>{link.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-6 border-t border-white/10 pt-4">
                    <Link
                      href={blogIndexPath(lang)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-brand-accent"
                    >
                      {blog.all}
                      <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {copy.faq.length > 0 && <Faq eyebrow={blog.eyebrow} title={blog.faq_title} questions={copy.faq} />}
    </>
  );
}
