import { redirect } from 'next/navigation';
import { Checklist } from '@/components/sections/Checklist';
import { Contact } from '@/components/sections/Contact';
import { Faq } from '@/components/sections/Faq';
import { Fit } from '@/components/sections/Fit';
import { Offer } from '@/components/sections/Offer';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDictionary } from '@/i18n/dictionaries';
import { offer24, resolveLocale } from '@/config/site';
import { serviceGraph } from '@/lib/site/json-ld';
import { pageMetadata } from '@/lib/site/metadata';

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  return pageMetadata(lang, await getDictionary(lang), 'offer');
}

export default async function OfferPage({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  // Links shared while the offer was on should still lead somewhere.
  if (!offer24.enabled) redirect(`/${lang}`);

  const dict = await getDictionary(lang);
  const page = dict.offer_page;
  const service = {
    name: dict.offer.eyebrow,
    type: dict.contact.types.website,
    description: `${dict.offer.subtitle} ${dict.offer.clock_text}`,
    crumb: page.crumb,
  };

  return (
    <>
      <JsonLd data={serviceGraph(lang, dict, 'offer', service, page.faq)} />
      <Offer lang={lang} dict={dict.offer} page={page} home={dict.common.home} />
      <Fit dict={page.fit} />
      <Checklist dict={page.list} />
      <Faq eyebrow={dict.faq.eyebrow} title={page.faq_title} questions={page.faq} />
      <Contact lang={lang} dict={dict.contact} preset="offer24" printMessage={dict.printing.whatsapp_message} />
    </>
  );
}
