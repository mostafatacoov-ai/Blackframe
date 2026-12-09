import { CircleCheck } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function Process({ dict }: { dict: Dictionary['process'] }) {
  return (
    <section id="process" className="section border-t border-white/[0.06] bg-gradient-to-b from-white/[0.015] to-transparent">
      <div className="container-x">
        <SectionHeading eyebrow={dict.eyebrow} title={dict.title} subtitle={dict.subtitle} align="center" />

        <ol className="relative mt-16 grid gap-6 md:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {/* Connector line, drawn on scroll (desktop) */}
          <div aria-hidden="true" className="absolute inset-x-[12.5%] top-6 hidden h-px bg-white/10 lg:block">
            <div className="reveal-line h-full w-full bg-gradient-to-r from-brand-accent via-amber-300 to-sky-400 rtl:bg-gradient-to-l" />
          </div>

          {dict.steps.map((step, i) => (
            <li
              key={step.title}
              className="reveal relative flex flex-col lg:items-center"
              style={{ '--reveal-delay': `${i * 140}ms` } as React.CSSProperties}
            >
              <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-background font-mono text-sm font-semibold text-brand-accent shadow-[0_0_0_6px_#07070a]">
                0{i + 1}
              </span>
              <div className="card group mt-6 flex flex-1 flex-col p-6 transition-colors duration-300 hover:border-white/20 lg:text-center">
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">
                  {dict.step} {i + 1}
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">{step.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 self-start rounded-full bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300 lg:self-center">
                  <CircleCheck className="h-3.5 w-3.5 text-emerald-400" />
                  {step.output}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
