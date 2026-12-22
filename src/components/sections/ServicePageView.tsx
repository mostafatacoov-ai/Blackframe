import { Contact } from '@/components/sections/Contact';
import { Faq } from '@/components/sections/Faq';
import { Fit } from '@/components/sections/Fit';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { JsonLd } from '@/components/ui/JsonLd';
import { resolveLocale, type Locale } from '@/config/site';
import { servicePage, type ServiceId } from '@/content/services';
import { getDictionary } from '@/i18n/dictionaries';
import { servicePageGraph } from '@/lib/site/json-ld';

/**
 * One service page. The copy lives in src/content/services.ts, so the page itself is the same
 * shape for every service: breadcrumb, title, sections, fit, questions, contact.
 */
export async function ServicePageView({ lang: rawLang, id }: { lang: string; id: ServiceId }) {
  const lang: Locale = resolveLocale(rawLang);
  const page = servicePage(id);
  if (!page) return null;

  const dict = await getDictionary(lang);
  const copy = page.copy[lang];

  return (
    <>
      <JsonLd data={servicePageGraph(lang, dict, page)} />

      <div className="container-x pb-24 pt-32 lg:pb-32 lg:pt-36">
        <Breadcrumb lang={lang} home={dict.common.home} here={copy.crumb} />

        <header className="max-w-3xl">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="heading-lg mt-5 text-balance">{copy.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-zinc-300">{copy.intro}</p>
        </header>

        <div className="mt-14 max-w-5xl divide-y divide-white/10 border-y border-white/10">
          {copy.sections.map((section) => (
            <section key={section.title} className="grid gap-4 py-9 md:grid-cols-[1fr_2fr] md:gap-10">
              <h2 className="font-display text-lg font-semibold text-white">{section.title}</h2>
              <div>
                <p className="leading-relaxed text-zinc-300">{section.text}</p>
                {section.items && (
                  <ul className="mt-5 space-y-2.5 text-[15px] leading-relaxed text-zinc-300">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>

      <Fit dict={copy.fit} />
      <Faq eyebrow={dict.faq.eyebrow} title={copy.faq_title} questions={copy.faq} />
      <Contact lang={lang} dict={dict.contact} printMessage={dict.printing.whatsapp_message} />
    </>
  );
}
