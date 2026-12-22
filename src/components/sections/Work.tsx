'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Lock, Plus, Star } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import type { Locale } from '@/config/site';
import { projects, type Project, type ProjectCategory } from '@/data/projects';

type Filter = 'all' | ProjectCategory;
const FILTERS: Filter[] = ['all', 'corporate', 'ecommerce', 'platform'];

export function Work({ lang, dict }: { lang: Locale; dict: Dictionary['work'] }) {
  const [filter, setFilter] = useState<Filter>('all');

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: projects.length, corporate: 0, ecommerce: 0, platform: 0 };
    projects.forEach((p) => (c[p.category] += 1));
    return c;
  }, []);

  const visible = filter === 'all' ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="work" className="section border-t border-white/[0.06] bg-gradient-to-b from-white/[0.015] to-transparent">
      <div className="container-x">
        <div className="flex flex-col gap-10">
          <div className="reveal max-w-3xl">
            <p className="eyebrow">{dict.eyebrow}</p>
            <h2 className="heading-lg mt-5 text-balance">{dict.title}</h2>
            <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
              {dict.subtitle}
              <span className="hidden [@media(hover:hover)]:inline"> {dict.hover_hint}</span>
            </p>
          </div>
          <div role="group" aria-label={dict.eyebrow} className="reveal flex flex-wrap gap-2">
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
                {dict.filters[f]}
                <span className={`text-xs ${filter === f ? 'text-black/75' : 'text-zinc-400'}`}>{counts[f]}</span>
              </button>
            ))}
          </div>
          <p role="status" aria-live="polite" className="sr-only">
            {dict.showing_count.replace('{count}', String(visible.length))}
          </p>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-20 lg:grid-cols-2">
          {visible.map((project, i) => (
            <ProjectCard
              key={project.slug}
              project={project}
              lang={lang}
              dict={dict}
              featured={filter === 'all' && i === 0}
              index={i}
            />
          ))}
          <NextProjectCard dict={dict} />
        </div>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  lang,
  dict,
  featured,
  index,
}: {
  project: Project;
  lang: Locale;
  dict: Dictionary['work'];
  featured: boolean;
  index: number;
}) {
  const content = project.content[lang];
  const hasLong = Boolean(project.images.long);
  const [loadLong, setLoadLong] = useState(false);

  // Only load the tall full-page screenshot when a pointer-hover device interacts with the card.
  const enableLongPreview = () => {
    if (!hasLong || loadLong) return;
    if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
      setLoadLong(true);
    }
  };

  return (
    <article
      onPointerEnter={enableLongPreview}
      onFocusCapture={enableLongPreview}
      className={`group animate-fade-up ${featured ? 'lg:col-span-2 lg:grid lg:grid-cols-12 lg:items-center lg:gap-14' : ''}`}
      style={{ animationDelay: `${Math.min(index, 4) * 90}ms` }}
    >
      <div className={`relative ${featured ? 'lg:col-span-8' : ''}`}>
        {/* Browser mock-up: scrolls through the full page on hover */}
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className="block overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/60 transition-[transform,border-color,box-shadow] duration-500 group-hover:-translate-y-1 group-hover:border-white/25 group-hover:shadow-[0_30px_80px_-20px_rgba(245,158,11,0.25)]"
        >
          <div dir="ltr" className="flex items-center gap-3 border-b border-white/10 bg-zinc-900 px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
            </div>
            <div className="mx-auto flex min-w-0 max-w-[60%] flex-1 items-center justify-center gap-1.5 rounded-md bg-white/[0.06] px-3 py-1 text-[11px] text-zinc-400">
              <Lock className="h-3 w-3 shrink-0" />
              <span className="truncate">{project.displayUrl}</span>
            </div>
            <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-colors group-hover:text-white" />
          </div>
          <div className="relative aspect-[16/10] overflow-hidden bg-zinc-950">
            <Image
              src={loadLong && project.images.long ? project.images.long : project.images.cover}
              alt={`${project.name} — ${project.content[lang].industry}`}
              fill
              sizes={featured ? '(min-width: 1024px) 760px, 100vw' : '(min-width: 1024px) 600px, 100vw'}
              className={`object-cover object-top ${
                loadLong && hasLong
                  ? 'transition-[object-position] duration-[1200ms] ease-out group-focus-within:object-bottom group-focus-within:duration-[7000ms] group-hover:object-bottom group-hover:duration-[7000ms] group-hover:ease-in-out'
                  : 'transition-transform duration-700 group-hover:scale-[1.03]'
              }`}
            />
          </div>
        </a>

        {/* Phone mock-up */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 end-4 w-[21%] min-w-[78px] max-w-[150px] rounded-[1.35rem] border-[3px] border-zinc-700 bg-black p-[3px] shadow-2xl shadow-black/80 transition-transform duration-500 group-hover:-translate-y-3 sm:end-6"
        >
          <div className="relative aspect-[390/844] overflow-hidden rounded-[1.05rem] bg-zinc-900">
            <Image src={project.images.mobile} alt="" fill sizes="150px" className="object-cover object-top" />
          </div>
        </div>
      </div>

      <div className={`mt-12 ${featured ? 'lg:col-span-4 lg:mt-0' : ''}`}>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs text-zinc-400">
          {featured && (
            <span className="chip border-amber-500/30 bg-amber-500/10 text-amber-300">
              <Star className="h-3 w-3 fill-current" />
              {dict.featured}
            </span>
          )}
          <span>{content.industry}</span>
          <span className="h-1 w-1 rounded-full bg-zinc-500" />
          <span>{dict.markets[project.market]}</span>
        </div>
        <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">{project.name}</h3>
        <p className="mt-3 leading-relaxed text-zinc-400">{content.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {content.highlights.map((h) => (
            <li key={h} className="chip">
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <p className="text-xs text-zinc-400">
            {dict.built_with}:{' '}
            <span dir="ltr" className="font-mono text-zinc-200">
              {project.stack.join(' · ')}
            </span>
          </p>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-white transition-colors hover:text-brand-accent"
          >
            {dict.visit}
            <span className="sr-only">: {project.name}</span>
            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </a>
        </div>
      </div>
    </article>
  );
}

function NextProjectCard({ dict }: { dict: Dictionary['work'] }) {
  return (
    <div className="group relative flex min-h-[340px] flex-col items-start justify-end overflow-hidden rounded-2xl border border-dashed border-white/20 p-8 transition-colors duration-500 hover:border-brand-accent/50 sm:p-10">
      <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      <span
        aria-hidden="true"
        className="absolute end-8 top-8 grid h-14 w-14 place-items-center rounded-full border border-white/15 text-zinc-400 transition-[transform,border-color,color] duration-500 group-hover:rotate-90 group-hover:border-brand-accent group-hover:text-brand-accent"
      >
        <Plus className="h-6 w-6" />
      </span>
      <h3 className="relative font-display text-2xl font-bold text-white sm:text-3xl">{dict.next_title}</h3>
      <p className="relative mt-3 max-w-sm leading-relaxed text-zinc-400">{dict.next_text}</p>
      <a href="#contact" className="btn-primary relative mt-7">
        {dict.next_btn}
        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
      </a>
    </div>
  );
}
