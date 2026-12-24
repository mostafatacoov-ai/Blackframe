import { Mail, ShieldCheck } from 'lucide-react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { JsonLd } from '@/components/ui/JsonLd';
import { PrivacyVisual } from '@/components/ui/PrivacyVisual';
import { getDictionary } from '@/i18n/dictionaries';
import { sitePage } from '@/config/pages';
import { resolveLocale, siteConfig } from '@/config/site';
import { privacyGraph } from '@/lib/site/json-ld';
import { pageMetadata } from '@/lib/site/metadata';

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  return pageMetadata(lang, await getDictionary(lang), 'privacy');
}

export default async function PrivacyPage({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  const dict = await getDictionary(lang);
  const page = dict.privacy;
  const { updated } = sitePage('privacy');

  const formattedUpdated = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(updated));

  return (
    <>
      <JsonLd data={privacyGraph(lang, dict)} />

      {/* Studio Privacy Hero */}
      <section className="relative isolate overflow-hidden pb-16 pt-32 lg:pb-24 lg:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid mask-radial absolute inset-0 opacity-60" />
          <div className="absolute inset-0 bg-[radial-gradient(580px_360px_at_28%_15%,rgba(56,189,248,0.1),transparent_70%),radial-gradient(500px_340px_at_82%_85%,rgba(245,158,11,0.09),transparent_70%)]" />
        </div>

        <div className="container-x">
          <Breadcrumb lang={lang} home={dict.common.home} here={page.crumb} />

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <header className="lg:col-span-7">
              <p className="eyebrow">{page.eyebrow}</p>
              <h1 className="heading-lg mt-5">{page.title}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300">{page.intro}</p>
              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-sm text-zinc-300">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 text-emerald-400" />
                {page.updated} <time dateTime={updated}>{formattedUpdated}</time>
              </p>
            </header>

            <div className="lg:col-span-5">
              <PrivacyVisual />
            </div>
          </div>
        </div>
      </section>

      {/* Numbered Policy Sections + Sticky Quick-Jump Contents */}
      <section className="border-t border-white/[0.06] py-16 lg:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28">
              <nav aria-label={page.toc_title} className="card p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">{page.toc_title}</h2>
                <ol className="mt-4 space-y-2.5 text-sm">
                  {page.sections.map((section, idx) => (
                    <li key={section.title}>
                      <a
                        href={`#policy-${idx + 1}`}
                        className="flex items-baseline gap-2.5 py-0.5 text-zinc-300 transition-colors hover:text-brand-accent"
                      >
                        <span aria-hidden="true" className="font-mono text-[11px] text-zinc-500">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="card p-6">
                <h2 className="font-display text-base font-semibold text-white">{page.contact_title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{page.contact_text}</p>
                <a
                  href={`mailto:${siteConfig.email}`}
                  dir="ltr"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-accent transition-colors hover:text-amber-300"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  {siteConfig.email}
                </a>
              </div>
            </div>
          </aside>

          <div className="space-y-5 lg:col-span-8">
            {page.sections.map((section, idx) => {
              const [before, after] = section.text.split('{email}');
              return (
                <section
                  key={section.title}
                  id={`policy-${idx + 1}`}
                  className="card scroll-mt-28 p-6 sm:p-8"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      aria-hidden="true"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-brand-accent"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-display text-lg font-semibold text-white sm:text-xl">{section.title}</h2>
                  </div>
                  <p className="mt-4 text-[15px] leading-relaxed text-zinc-300 sm:text-base">
                    {before}
                    {after !== undefined && (
                      <>
                        <a
                          href={`mailto:${siteConfig.email}`}
                          className="text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-brand-accent"
                        >
                          <bdi>{siteConfig.email}</bdi>
                        </a>
                        {after}
                      </>
                    )}
                  </p>
                </section>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
