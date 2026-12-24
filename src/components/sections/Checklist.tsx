import type { Dictionary } from '@/i18n/dictionaries';

/** What the visitor can prepare. */
export function Checklist({ dict }: { dict: Dictionary['printing_page']['list'] }) {
  return (
    <section className="section border-t border-white/[0.06] bg-white/[0.015]">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="reveal lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className="heading-lg text-balance lg:text-[2.6rem]">{dict.title}</h2>
            <p className="mt-5 leading-relaxed text-zinc-400">{dict.text}</p>
          </div>
        </div>
        <ol className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
          {dict.items.map((item, i) => (
            <li
              key={item.title}
              className="card reveal p-6"
              style={{ '--reveal-delay': `${i * 80}ms` } as React.CSSProperties}
            >
              <span
                aria-hidden="true"
                className="inline-grid h-8 w-8 place-items-center rounded-lg border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-brand-accent"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
