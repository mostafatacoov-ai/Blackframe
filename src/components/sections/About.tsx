import Image from 'next/image';
import { Compass, Languages, Target } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { projects } from '@/data/projects';

export function About({ dict }: { dict: Dictionary['about'] }) {
  const stats = [
    { value: String(projects.length), label: dict.stat_projects_label },
    { value: dict.stat_markets_value, label: dict.stat_markets_label },
    { value: dict.stat_lang_value, label: dict.stat_lang_label },
  ];

  return (
    <section id="about" className="section overflow-hidden border-t border-white/[0.06]">
      <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-14">
        {/* Image with floating details */}
        <div className="reveal relative lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10">
            <Image
              src="/images/studio.jpg"
              alt={dict.image_alt}
              fill
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover transition-transform duration-[1.5s] hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
          </div>

          <div
            aria-hidden="true"
            dir="ltr"
            className="absolute -top-5 end-4 animate-float rounded-xl border border-white/10 bg-zinc-950/90 px-4 py-3 font-mono text-[12px] shadow-2xl backdrop-blur sm:end-8"
          >
            <span className="text-sky-400">&lt;html</span> <span className="text-zinc-300">lang=</span>
            <span className="text-emerald-300">&quot;ar&quot;</span> <span className="text-zinc-300">dir=</span>
            <span className="text-emerald-300">&quot;rtl&quot;</span>
            <span className="text-sky-400">&gt;</span>
          </div>

          <div className="absolute -bottom-6 start-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/90 p-4 pe-6 shadow-2xl backdrop-blur sm:start-8">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-accent/15 text-brand-accent">
              <Languages className="h-5 w-5" />
            </span>
            <div>
              <div className="font-display text-lg font-bold text-white">{dict.stat_lang_value}</div>
              <div className="text-xs text-zinc-400">{dict.stat_lang_label}</div>
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="lg:col-span-6">
          <div className="reveal">
            <p className="eyebrow">{dict.eyebrow}</p>
            <h2 className="heading-lg mt-5 text-balance">{dict.title}</h2>
            <p className="mt-6 text-lg leading-relaxed text-zinc-300">{dict.p1}</p>
            <p className="mt-4 leading-relaxed text-zinc-400">{dict.p2}</p>
          </div>

          <dl className="reveal mt-10 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02] rtl:divide-x-reverse">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col px-4 py-5 text-center sm:px-6">
                <dt className="order-2 mt-1 text-[11px] leading-snug text-zinc-500 sm:text-xs">{stat.label}</dt>
                <dd className="font-display text-xl font-bold text-white sm:text-2xl">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              { icon: Compass, title: dict.vision_title, text: dict.vision_desc, tone: 'text-brand-accent bg-brand-accent/10' },
              { icon: Target, title: dict.mission_title, text: dict.mission_desc, tone: 'text-sky-400 bg-sky-400/10' },
            ].map(({ icon: Icon, title, text, tone }, i) => (
              <div
                key={title}
                className="card reveal p-6"
                style={{ '--reveal-delay': `${i * 100}ms` } as React.CSSProperties}
              >
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
