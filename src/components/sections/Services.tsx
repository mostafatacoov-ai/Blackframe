import { ArrowRight, Boxes, Check, CodeXml, LayoutDashboard, LifeBuoy, PenTool, ShoppingBag, Smartphone, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { Dictionary } from '@/i18n/dictionaries';
import { SERVICE_SLUGS_BY_KEY, servicePath } from '@/config/services';
import type { Locale } from '@/config/site';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SpotlightGroup } from '@/components/ui/SpotlightGroup';
import { ServiceArt } from '@/components/ui/ServiceArt';

const icons: Record<string, LucideIcon> = {
  website: CodeXml,
  ecommerce: ShoppingBag,
  webapp: LayoutDashboard,
  mobile: Smartphone,
  uiux: PenTool,
  support: LifeBuoy,
  print3d: Boxes,
};

// Bento layout on large screens: 3+3 / 2+2+2 / 3+3. With two columns the seventh card takes a full row.
const spans: Record<string, string> = {
  website: 'lg:col-span-3',
  ecommerce: 'lg:col-span-3',
  webapp: 'lg:col-span-2',
  mobile: 'lg:col-span-2',
  uiux: 'lg:col-span-2',
  support: 'lg:col-span-3',
  print3d: 'md:col-span-2 lg:col-span-3',
};

const stack = ['Next.js', 'React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Vite', 'React Native'];

export function Services({ lang, dict }: { lang: Locale; dict: Dictionary['services'] }) {
  return (
    <section id="services" className="section">
      <div className="container-x">
        <SectionHeading eyebrow={dict.eyebrow} title={dict.title} subtitle={dict.subtitle} />

        <SpotlightGroup className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {dict.items.map((item, i) => {
            const Icon = icons[item.id] ?? CodeXml;
            const wide = item.id === 'print3d';
            return (
              <article
                key={item.id}
                className={`spotlight card reveal group p-6 sm:p-7 ${spans[item.id] ?? 'lg:col-span-2'}`}
                style={{ '--reveal-delay': `${(i % 3) * 80}ms` } as React.CSSProperties}
              >
                <div className={`relative z-[1] flex h-full flex-col gap-6 ${wide ? 'md:max-lg:flex-row-reverse md:max-lg:items-center md:max-lg:gap-10' : ''}`}>
                  <div className={wide ? 'md:max-lg:w-5/12' : ''}>
                    <ServiceArt id={item.id} />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-accent transition-colors duration-300 group-hover:border-brand-accent/40 group-hover:bg-brand-accent/10">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-xl font-semibold text-white">
                        {SERVICE_SLUGS_BY_KEY[item.id] ? (
                          <Link
                            href={servicePath(lang, SERVICE_SLUGS_BY_KEY[item.id])}
                            className="transition-colors hover:text-brand-accent"
                          >
                            {item.title}
                          </Link>
                        ) : (
                          item.title
                        )}
                      </h3>
                    </div>
                    <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">{item.description}</p>
                    <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                      {item.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                          {point}
                        </li>
                      ))}
                    </ul>
                    {item.id === 'print3d' ? (
                      <a
                        href="#printing"
                        className="mt-auto inline-flex items-center gap-1.5 self-start pt-6 text-sm font-semibold text-white transition-colors hover:text-brand-accent"
                      >
                        {dict.print3d_link}
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                      </a>
                    ) : SERVICE_SLUGS_BY_KEY[item.id] ? (
                      <Link
                        href={servicePath(lang, SERVICE_SLUGS_BY_KEY[item.id])}
                        className="mt-auto inline-flex items-center gap-1.5 self-start pt-6 text-sm font-semibold text-white transition-colors hover:text-brand-accent"
                      >
                        {dict.explore_service}
                        <span className="sr-only">: {item.title}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                      </Link>
                    ) : (
                      <a
                        href="#contact"
                        className="mt-auto inline-flex items-center gap-1.5 self-start pt-6 text-sm font-medium text-zinc-300 transition-colors hover:text-brand-accent"
                      >
                        {dict.inquire_link}
                        <span className="sr-only">: {item.title}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </SpotlightGroup>

        <div className="reveal mt-12 flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">{dict.stack_label}</span>
          <ul className="flex flex-wrap justify-center gap-2" dir="ltr">
            {stack.map((tech) => (
              <li key={tech} className="chip font-mono text-[12px]">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
