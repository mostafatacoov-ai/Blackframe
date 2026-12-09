import { Hero } from '@/components/sections/Hero';
import { Clients } from '@/components/sections/Clients';
import { Services } from '@/components/sections/Services';
import { Work } from '@/components/sections/Work';
import { About } from '@/components/sections/About';
import { WhyUs } from '@/components/sections/WhyUs';
import { Process } from '@/components/sections/Process';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { Contact } from '@/components/sections/Contact';
import { getDictionary } from '@/i18n/dictionaries';
import { defaultLocale, isLocale } from '@/config/site';

export default async function HomePage({ params }: { params: { lang: string } }) {
  const lang = isLocale(params.lang) ? params.lang : defaultLocale;
  const dict = await getDictionary(lang);

  return (
    <>
      <Hero dict={dict.hero} />
      <Clients dict={dict.clients} />
      <Services dict={dict.services} />
      <Work lang={lang} dict={dict.work} />
      <About dict={dict.about} />
      <WhyUs dict={dict.why} />
      <Process dict={dict.process} />
      <CtaBanner dict={dict.cta} whatsappMessage={dict.common.whatsapp_message} />
      <Contact dict={dict.contact} />
    </>
  );
}
