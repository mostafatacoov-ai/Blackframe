import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { blogPostPath } from '@/config/blog';
import type { Locale } from '@/config/site';
import type { Post } from '@/content/blog/posts';
import { ArticleVisual } from '@/components/ui/ArticleVisual';

const formatDate = (lang: Locale, iso: string) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));

/** One article card on the blog index, with its content-specific studio visual header. */
export function ArticleCard({ lang, post, dict }: { lang: Locale; post: Post; dict: Dictionary['blog'] }) {
  const copy = post.copy[lang];
  return (
    <article className="spotlight card group flex h-full flex-col p-5 sm:p-6">
      <div className="relative z-[1] flex h-full flex-col">
        <Link href={blogPostPath(lang, post.slug)} tabIndex={-1} aria-hidden="true" className="block">
          <ArticleVisual slug={post.slug} category={post.category} compact />
        </Link>

        <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs text-zinc-400">
          <span className="chip border-white/15 bg-white/[0.04] text-zinc-300">{dict.categories[post.category]}</span>
          <time dateTime={post.date}>{formatDate(lang, post.date)}</time>
        </div>

        <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-white">
          <Link href={blogPostPath(lang, post.slug)} className="transition-colors hover:text-brand-accent">
            {copy.title}
          </Link>
        </h2>

        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-zinc-400">{copy.excerpt}</p>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-sm">
          <span className="text-zinc-400">{dict.min_read.replace('{minutes}', String(post.minutes))}</span>
          <Link
            href={blogPostPath(lang, post.slug)}
            className="inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-brand-accent"
          >
            {dict.read}
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export { formatDate };
