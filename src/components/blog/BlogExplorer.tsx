'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { blogPostPath } from '@/config/blog';
import type { Locale } from '@/config/site';
import type { Post } from '@/content/blog/posts';
import { ArticleCard, formatDate } from '@/components/blog/ArticleCard';
import { ArticleVisual } from '@/components/ui/ArticleVisual';
import { SpotlightGroup } from '@/components/ui/SpotlightGroup';

type Filter = 'all' | Post['category'];
const FILTERS: Filter[] = ['all', 'pricing', 'web', 'ecommerce', 'printing'];

interface BlogExplorerProps {
  lang: Locale;
  posts: Post[];
  dict: Dictionary['blog'];
}

export function BlogExplorer({ lang, posts, dict }: BlogExplorerProps) {
  const [filter, setFilter] = useState<Filter>('all');

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: posts.length, pricing: 0, web: 0, ecommerce: 0, printing: 0 };
    posts.forEach((p) => (c[p.category] += 1));
    return c;
  }, [posts]);

  const visible = filter === 'all' ? posts : posts.filter((p) => p.category === filter);
  const featured = filter === 'all' ? visible[0] : null;
  const rest = featured ? visible.slice(1) : visible;

  return (
    <div>
      {/* Category filter pills */}
      <div role="group" aria-label={dict.eyebrow} className="flex flex-wrap gap-2">
        {FILTERS.filter((f) => counts[f] > 0).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 ${
              filter === f
                ? 'border-white bg-white text-black'
                : 'border-white/20 bg-white/[0.03] text-zinc-200 hover:border-white/40 hover:text-white'
            }`}
          >
            {f === 'all' ? dict.all_filter : dict.categories[f]}
            <span className={`text-xs ${filter === f ? 'text-black/75' : 'text-zinc-400'}`}>{counts[f]}</span>
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {dict.showing_count.replace('{count}', String(visible.length))}
      </p>

      {/* Featured lead article when showing all */}
      {featured && (
        <SpotlightGroup className="mt-10">
          <article className="spotlight card group grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10">
            <div className="relative z-[1] lg:col-span-6">
              <Link href={blogPostPath(lang, featured.slug)} tabIndex={-1} aria-hidden="true" className="block">
                <ArticleVisual slug={featured.slug} category={featured.category} />
              </Link>
            </div>
            <div className="relative z-[1] flex flex-col lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400">
                <span className="chip border-amber-500/35 bg-amber-500/10 text-amber-300">
                  <Star className="h-3 w-3 fill-current" />
                  {dict.featured}
                </span>
                <span className="chip border-white/15 bg-white/[0.04] text-zinc-300">
                  {dict.categories[featured.category]}
                </span>
                <time dateTime={featured.date}>{formatDate(lang, featured.date)}</time>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                <Link href={blogPostPath(lang, featured.slug)} className="transition-colors hover:text-brand-accent">
                  {featured.copy[lang].title}
                </Link>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-zinc-300">{featured.copy[lang].excerpt}</p>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-sm">
                <span className="text-zinc-400">
                  {dict.min_read.replace('{minutes}', String(featured.minutes))}
                </span>
                <Link
                  href={blogPostPath(lang, featured.slug)}
                  className="inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-brand-accent"
                >
                  {dict.read}
                  <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </Link>
              </div>
            </div>
          </article>
        </SpotlightGroup>
      )}

      {/* Article grid */}
      <SpotlightGroup className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((post) => (
          <ArticleCard key={post.slug} lang={lang} post={post} dict={dict} />
        ))}
      </SpotlightGroup>
    </div>
  );
}
