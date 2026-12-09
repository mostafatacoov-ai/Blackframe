import { ArrowRight } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { whatsappLink } from '@/config/site';
import { WhatsAppIcon } from '@/components/ui/icons';

export function CtaBanner({ dict, whatsappMessage }: { dict: Dictionary['cta']; whatsappMessage: string }) {
  const wa = whatsappLink(whatsappMessage);

  return (
    <section className="py-12 sm:py-16">
      <div className="container-x">
        <div className="gradient-ring reveal rounded-[2rem] px-6 py-16 text-center sm:px-12 sm:py-20">
          <div aria-hidden="true" className="bg-grid mask-radial absolute inset-0 z-0 opacity-60" />
          <div className="relative z-[1]">
          <p className="eyebrow justify-center">{dict.eyebrow}</p>
          <h2 className="heading-lg mx-auto mt-5 max-w-3xl text-balance">{dict.title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">{dict.subtitle}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#contact" className="btn-primary group w-full sm:w-auto">
              {dict.btn_start}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </a>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full sm:w-auto">
                <WhatsAppIcon className="h-5 w-5" />
                {dict.btn_whatsapp}
              </a>
            )}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
