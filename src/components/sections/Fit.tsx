import { Check, MessageCircleQuestion } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';

/** What a service suits, next to what needs a closer look first. */
export function Fit({ dict }: { dict: Dictionary['printing_page']['fit'] }) {
  return (
    <section className="section border-t border-white/[0.06]">
      <div className="container-x">
        <div className="reveal max-w-3xl">
          <h2 className="heading-lg text-balance">{dict.title}</h2>
          <p className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg">{dict.text}</p>
        </div>

        <div className="reveal mt-12 grid overflow-hidden rounded-3xl border border-white/10 lg:grid-cols-2">
          <div className="bg-brand-accent/[0.06] p-7 sm:p-10">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-accent/15 text-brand-accent">
                <Check aria-hidden="true" className="h-5 w-5" strokeWidth={2.5} />
              </span>
              <h3 className="font-display text-xl font-semibold text-white">{dict.yes_title}</h3>
            </div>
            <ul className="mt-6 space-y-4 text-zinc-200">
              {dict.yes.map((item) => (
                <li key={item} className="flex items-start gap-3.5 leading-relaxed">
                  <Check aria-hidden="true" className="mt-1 h-[18px] w-[18px] shrink-0 text-brand-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-white/10 bg-white/[0.02] p-7 sm:p-10 lg:border-s lg:border-t-0">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-400/15 text-sky-400">
                <MessageCircleQuestion aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="font-display text-xl font-semibold text-white">{dict.no_title}</h3>
            </div>
            <ul className="mt-6 space-y-4 text-zinc-300">
              {dict.no.map((item) => (
                <li key={item} className="flex items-start gap-3.5 leading-relaxed">
                  <MessageCircleQuestion aria-hidden="true" className="mt-1 h-[18px] w-[18px] shrink-0 text-sky-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="reveal mt-6 text-zinc-400">{dict.note}</p>
      </div>
    </section>
  );
}
