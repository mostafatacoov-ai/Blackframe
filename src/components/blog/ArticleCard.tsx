import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { blogPostPath } from '@/config/blog';
import type { Locale } from '@/config/site';
import type { Post } from '@/content/blog/posts';

const formatDate = (lang: Locale, iso: string) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));

/** One article on the blog index. Same card as the rest of the site: no new styling. */
export function ArticleCard({ lang, post, dict }: { lang: Locale; post: Post; dict: Dictionary['blog'] }) {
  const copy = post.copy[lang];
  return (
    <article className="card reveal group flex h-full flex-col p-6 sm:p-7">
      <div className="flex items-center gap-3 text-xs text-zinc-400">
        <span className="chip border-white/15 bg-white/[0.04] text-zinc-300">{dict.categories[post.category]}</span>
        <time dateTime={post.date}>{formatDate(lang, post.date)}</time>
      </div>
      <h2 className="mt-5 font-display text-xl font-semibold leading-snug text-white">
        <Link href={blogPostPath(lang, post.slug)} className="transition-colors hover:text-brand-accent">
          {copy.title}
        </Link>
      </h2>
      <p className="mt-4 flex-1 text-[15px] leading-relaxed text-zinc-400">{copy.excerpt}</p>
      <div className="mt-6 flex items-center justify-between gap-4 text-sm">
        <span className="text-zinc-500">{dict.min_read.replace('{minutes}', String(post.minutes))}</span>
        <Link
          href={blogPostPath(lang, post.slug)}
          className="inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-brand-accent"
        >
          {dict.read}
          <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    </article>
  );
}

export { formatDate };
