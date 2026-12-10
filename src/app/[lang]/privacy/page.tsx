import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { JsonLd } from '@/components/ui/JsonLd';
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

  return (
    <div className="container-x pb-24 pt-32 lg:pb-32 lg:pt-36">
      <JsonLd data={privacyGraph(lang, dict)} />
      <Breadcrumb lang={lang} home={dict.common.home} here={page.crumb} />
      <h1 className="heading-lg">{page.title}</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300">{page.intro}</p>
      <p className="mt-3 text-sm text-zinc-400">
        {page.updated}{' '}
        <time dateTime={updated}>
          {new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(
            new Date(updated)
          )}
        </time>
      </p>

      <div className="mt-14 max-w-5xl divide-y divide-white/10 border-y border-white/10">
        {page.sections.map((section) => {
          const [before, after] = section.text.split('{email}');
          return (
            <section key={section.title} className="grid gap-3 py-8 md:grid-cols-[1fr_2fr] md:gap-10">
              <h2 className="font-display text-lg font-semibold text-white">{section.title}</h2>
              <p className="leading-relaxed text-zinc-300">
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
  );
}
