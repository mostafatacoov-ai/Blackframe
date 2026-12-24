import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { Contact } from '@/components/sections/Contact';
import { Faq } from '@/components/sections/Faq';
import { Fit } from '@/components/sections/Fit';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ContactLink } from '@/components/ui/ContactLink';
import type { ContactPreset } from '@/components/ui/contact-preset';
import { WhatsAppIcon } from '@/components/ui/icons';
import { JsonLd } from '@/components/ui/JsonLd';
import { ServiceHeroVisual } from '@/components/ui/ServiceHeroVisual';
import { SpotlightGroup } from '@/components/ui/SpotlightGroup';
import { pagePath } from '@/config/pages';
import { servicePath } from '@/config/services';
import { resolveLocale, whatsappLink, type Locale } from '@/config/site';
import { servicePage, servicePages, type ServiceId } from '@/content/services';
import { getDictionary } from '@/i18n/dictionaries';
import { servicePageGraph } from '@/lib/site/json-ld';

const SERVICE_PRESET: Record<ServiceId, ContactPreset> = {
  websites: 'website',
  ecommerce: 'ecommerce',
  webapps: 'webapp',
  mobile: 'mobile',
  uiux: 'uiux',
  support: 'other',
};

/**
 * One dedicated service page, styled to match the Black Frame studio theme:
 * atmospheric hero with bespoke service visual, spotlight deliverables grid, fit comparison,
 * FAQ, cross-service links, and pre-selected contact form.
 */
export async function ServicePageView({ lang: rawLang, id }: { lang: string; id: ServiceId }) {
  const lang: Locale = resolveLocale(rawLang);
  const page = servicePage(id);
  if (!page) return null;

  const dict = await getDictionary(lang);
  const copy = page.copy[lang];
  const preset = SERVICE_PRESET[id];
  const wa = whatsappLink(dict.common.whatsapp_message);
  const otherServices = servicePages.filter((s) => s.id !== id);

  return (
    <>
      <JsonLd data={servicePageGraph(lang, dict, page)} />

      {/* Studio Hero Band (immediate LCP, zero reveal opacity delay above the fold) */}
      <section className="relative isolate overflow-hidden pb-20 pt-32 lg:pb-28 lg:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid mask-radial absolute inset-0 opacity-65" />
          <div className="absolute inset-0 bg-[radial-gradient(640px_420px_at_28%_10%,rgba(245,158,11,0.11),transparent_70%),radial-gradient(520px_380px_at_84%_86%,rgba(56,189,248,0.09),transparent_70%)]" />
        </div>

        <div className="container-x">
          <Breadcrumb lang={lang} home={dict.common.home} here={copy.crumb} />

          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
            <header className="lg:col-span-6">
              <p className="eyebrow">{copy.eyebrow}</p>
              <h1 className="heading-lg mt-5 text-balance xl:text-[3.3rem]">{copy.title}</h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">{copy.intro}</p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <ContactLink preset={preset} className="btn-primary group">
                  {dict.services.page_cta_primary}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </ContactLink>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                    {dict.services.page_cta_whatsapp}
                  </a>
                )}
              </div>
            </header>

            <div className="lg:col-span-6">
              <ServiceHeroVisual id={id} />
            </div>
          </div>
        </div>
      </section>

      {/* Spotlight Bento Grid of Core Capabilities */}
      <section className="section border-t border-white/[0.06] bg-gradient-to-b from-white/[0.015] to-transparent">
        <div className="container-x">
          <p className="eyebrow reveal">{dict.services.page_deliverables_eyebrow}</p>

          <SpotlightGroup className="mt-10 grid gap-5 lg:grid-cols-2">
            {copy.sections.map((section, i) => (
              <article
                key={section.title}
                className="spotlight card reveal group flex flex-col p-7 sm:p-9"
                style={{ '--reveal-delay': `${(i % 2) * 90}ms` } as React.CSSProperties}
              >
                <div className="relative z-[1] flex h-full flex-col">
                  <div className="flex items-center gap-3.5">
                    <span
                      aria-hidden="true"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-brand-accent transition-colors duration-300 group-hover:border-brand-accent/50 group-hover:bg-brand-accent/10"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">{section.title}</h2>
                  </div>

                  <p className="mt-5 text-[15px] leading-relaxed text-zinc-300 sm:text-base">{section.text}</p>

                  {section.items && (
                    <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm leading-relaxed text-zinc-300">
                      {section.items.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-accent/15 text-brand-accent">
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </SpotlightGroup>
        </div>
      </section>

      <Fit dict={copy.fit} />
      <Faq eyebrow={dict.faq.eyebrow} title={copy.faq_title} questions={copy.faq} />

      {/* Cross-service discovery strip for visitors & internal SEO linking */}
      <section className="section border-t border-white/[0.06] bg-white/[0.015]">
        <div className="container-x">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">{dict.services.other_services_eyebrow}</p>
            <h2 className="heading-lg mt-4 text-balance lg:text-4xl">{dict.services.other_services_title}</h2>
          </div>

          <SpotlightGroup className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherServices.map((other) => (
              <Link
                key={other.id}
                href={servicePath(lang, other.slug)}
                className="spotlight card reveal group flex flex-col justify-between p-6 transition-colors hover:border-white/25"
              >
                <div className="relative z-[1]">
                  <span className="text-xs font-medium text-brand-accent">{other.copy[lang].eyebrow}</span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white transition-colors group-hover:text-brand-accent">
                    {other.copy[lang].crumb}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                    {other.copy[lang].meta.description}
                  </p>
                </div>
                <span className="relative z-[1] mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-200 transition-colors group-hover:text-brand-accent">
                  {dict.services.explore_service}
                  <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </span>
              </Link>
            ))}
            <Link
              href={pagePath(lang, 'printing')}
              className="spotlight card reveal group flex flex-col justify-between p-6 transition-colors hover:border-white/25"
            >
              <div className="relative z-[1]">
                <span className="text-xs font-medium text-brand-accent">{dict.printing.eyebrow}</span>
                <h3 className="mt-2 font-display text-lg font-semibold text-white transition-colors group-hover:text-brand-accent">
                  {dict.printing_page.crumb}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                  {dict.printing_page.meta.description}
                </p>
              </div>
              <span className="relative z-[1] mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-200 transition-colors group-hover:text-brand-accent">
                {dict.services.explore_service}
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </span>
            </Link>
          </SpotlightGroup>
        </div>
      </section>

      <Contact lang={lang} dict={dict.contact} preset={preset} printMessage={dict.printing.whatsapp_message} />
    </>
  );
}
