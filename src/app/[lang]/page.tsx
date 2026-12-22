import { Hero } from '@/components/sections/Hero';
import { Clients } from '@/components/sections/Clients';
import { Offer } from '@/components/sections/Offer';
import { Services } from '@/components/sections/Services';
import { Work } from '@/components/sections/Work';
import { Printing } from '@/components/sections/Printing';
import { About } from '@/components/sections/About';
import { WhyUs } from '@/components/sections/WhyUs';
import { Process } from '@/components/sections/Process';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { Faq } from '@/components/sections/Faq';
import { Contact } from '@/components/sections/Contact';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDictionary } from '@/i18n/dictionaries';
import { offer24, resolveLocale } from '@/config/site';
import { homeQuestions } from '@/lib/site/faq';
import { homeGraph } from '@/lib/site/json-ld';
import { pageMetadata } from '@/lib/site/metadata';

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  return pageMetadata(lang, await getDictionary(lang), 'home');
}

export default async function HomePage({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  const dict = await getDictionary(lang);
  const questions = homeQuestions(lang, dict);

  return (
    <>
      <JsonLd data={homeGraph(lang, dict, questions)} />
      <Hero dict={dict.hero} pauseLabel={dict.common.pause} playLabel={dict.common.play} />
      <Clients dict={dict.clients} pauseLabel={dict.common.pause} playLabel={dict.common.play} />
      {offer24.enabled && <Offer lang={lang} dict={dict.offer} page={dict.offer_page} />}
      <Services lang={lang} dict={dict.services} />
      <Work lang={lang} dict={dict.work} />
      <Printing lang={lang} dict={dict.printing} page={dict.printing_page} />
      <About dict={dict.about} />
      <WhyUs dict={dict.why} />
      <Process dict={dict.process} />
      <Faq eyebrow={dict.faq.eyebrow} title={dict.faq.title} subtitle={dict.faq.subtitle} questions={questions} />
      <CtaBanner dict={dict.cta} whatsappMessage={dict.common.whatsapp_message} />
      <Contact lang={lang} dict={dict.contact} printMessage={dict.printing.whatsapp_message} />
    </>
  );
}
