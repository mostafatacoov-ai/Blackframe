import { Plus } from 'lucide-react';
import type { Question } from '@/lib/site/faq';

interface FaqProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  questions: Question[];
}

/** Plain `<details>`: the answers are in the page for search engines, and it works without scripts. */
export function Faq({ eyebrow, title, subtitle, questions }: FaqProps) {
  return (
    <section id="faq" className="section border-t border-white/[0.06]">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="reveal lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="heading-lg mt-5 text-balance lg:text-[2.6rem]">{title}</h2>
            {subtitle && <p className="mt-5 leading-relaxed text-zinc-400">{subtitle}</p>}
          </div>
        </div>

        <div className="reveal border-t border-white/10 lg:col-span-8">
          {questions.map(({ q, a }) => (
            <details key={q} className="group border-b border-white/10">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-start [&::-webkit-details-marker]:hidden">
                <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-brand-accent group-open:text-brand-accent sm:text-xl">
                  {q}
                </h3>
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 text-zinc-300 transition-transform duration-300 group-open:rotate-45 group-open:border-brand-accent/50 group-open:text-brand-accent"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 pe-12 leading-relaxed text-zinc-300">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
