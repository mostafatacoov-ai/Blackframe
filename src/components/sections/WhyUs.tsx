import { Gauge, Handshake, Languages, Users, type LucideIcon } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightGroup } from '@/components/ui/SpotlightGroup';

const icons: Record<string, LucideIcon> = {
  bilingual: Languages,
  performance: Gauge,
  team: Users,
  partner: Handshake,
};

// Token types: c=comment k=keyword v=variable a=key s=string b=boolean p=punctuation
type Token = [keyof typeof tokenColor, string];
const tokenColor = {
  c: 'text-zinc-500 italic',
  k: 'text-sky-400',
  v: 'text-amber-300',
  a: 'text-sky-200',
  s: 'text-emerald-300',
  b: 'text-amber-400',
  p: 'text-zinc-400',
};

const code: Token[][] = [
  [['c', '// every project starts here']],
  [['k', 'export const '], ['v', 'project'], ['p', ' = {']],
  [['a', '  client'], ['p', ': '], ['s', "'your brand'"], ['p', ',']],
  [['a', '  languages'], ['p', ': ['], ['s', "'ar'"], ['p', ', '], ['s', "'en'"], ['p', '],']],
  [['a', '  direction'], ['p', ': '], ['s', "'rtl + ltr'"], ['p', ',']],
  [['a', '  devices'], ['p', ': '], ['s', "'every screen'"], ['p', ',']],
  [['a', '  performance'], ['p', ': '], ['s', "'fast'"], ['p', ',']],
  [['a', '  seo'], ['p', ': '], ['b', 'true'], ['p', ',']],
  [['a', '  support'], ['p', ': '], ['s', "'after launch'"], ['p', ',']],
  [['p', '};']],
];

export function WhyUs({ dict }: { dict: Dictionary['why'] }) {
  return (
    <section id="why-us" className="section isolate border-t border-white/[0.06]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(640px_360px_at_50%_42%,rgba(56,189,248,0.08),transparent_70%)]"
      />
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <SectionHeading eyebrow={dict.eyebrow} title={dict.title} subtitle={dict.subtitle} />
          <SpotlightGroup className="mt-12 grid gap-4 sm:grid-cols-2">
            {dict.items.map((item, i) => {
              const Icon = icons[item.id] ?? Gauge;
              return (
                <div
                  key={item.id}
                  className="spotlight card reveal group p-6"
                  style={{ '--reveal-delay': `${i * 80}ms` } as React.CSSProperties}
                >
                  <div className="relative z-[1]">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-accent transition-colors duration-300 group-hover:border-brand-accent/40 group-hover:bg-brand-accent/10">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-display text-lg font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </SpotlightGroup>
        </div>

        {/* Code editor + terminal */}
        <div className="reveal lg:col-span-5 lg:pt-16" style={{ '--reveal-delay': '150ms' } as React.CSSProperties}>
          <div
            aria-hidden="true"
            dir="ltr"
            className="overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b10] text-left shadow-[0_40px_100px_-30px_rgba(56,189,248,0.25)] lg:sticky lg:top-28"
          >
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="ms-3 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                project.config.ts
              </span>
            </div>
            <pre className="overflow-x-auto px-5 py-5 font-mono text-[12.5px] leading-7 sm:text-[13px]">
              <code>
                {code.map((tokens, i) => (
                  <div key={i} className="flex">
                    <span className="w-8 shrink-0 select-none text-zinc-700">{i + 1}</span>
                    <span>
                      {tokens.map(([type, text], j) => (
                        <span key={j} className={tokenColor[type]}>
                          {text}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
              </code>
            </pre>
            <div className="border-t border-white/10 bg-black/50 px-5 py-4 font-mono text-[12px] leading-6">
              <div className="text-zinc-400">
                <span className="text-zinc-600">$</span> npm run launch
              </div>
              <div className="text-emerald-400">
                ✓ {dict.terminal_done}
                <span className="ms-1 inline-block h-3.5 w-2 translate-y-0.5 animate-blink bg-zinc-300" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
