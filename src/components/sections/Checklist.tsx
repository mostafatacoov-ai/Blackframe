import type { Dictionary } from '@/i18n/dictionaries';

/** What the visitor can prepare. */
export function Checklist({ dict }: { dict: Dictionary['printing_page']['list'] }) {
  return (
    <section className="section border-t border-white/[0.06] bg-white/[0.015]">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="reveal lg:col-span-4">
          <h2 className="heading-lg text-balance lg:text-[2.6rem]">{dict.title}</h2>
          <p className="mt-5 leading-relaxed text-zinc-400">{dict.text}</p>
        </div>
        <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:col-span-8">
          {dict.items.map((item) => (
            <li key={item.title} className="reveal border-t border-white/15 pt-5">
              <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-zinc-400">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
