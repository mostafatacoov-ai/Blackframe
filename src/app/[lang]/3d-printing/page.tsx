import { Checklist } from '@/components/sections/Checklist';
import { Contact } from '@/components/sections/Contact';
import { Faq } from '@/components/sections/Faq';
import { Fit } from '@/components/sections/Fit';
import { Printing } from '@/components/sections/Printing';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDictionary } from '@/i18n/dictionaries';
import { resolveLocale } from '@/config/site';
import { serviceGraph } from '@/lib/site/json-ld';
import { pageMetadata } from '@/lib/site/metadata';

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  return pageMetadata(lang, await getDictionary(lang), 'printing');
}

export default async function PrintingPage({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  const dict = await getDictionary(lang);
  const page = dict.printing_page;
  const service = { name: page.title, type: dict.printing.eyebrow, description: page.p1, crumb: page.crumb };

  return (
    <>
      <JsonLd data={serviceGraph(lang, dict, 'printing', service, page.faq)} />
      <Printing lang={lang} dict={dict.printing} page={page} home={dict.common.home} />
      <Fit dict={page.fit} />
      <Checklist dict={page.list} />
      <Faq eyebrow={dict.faq.eyebrow} title={page.faq_title} questions={page.faq} />
      <Contact lang={lang} dict={dict.contact} preset="print3d" printMessage={dict.printing.whatsapp_message} />
    </>
  );
}
