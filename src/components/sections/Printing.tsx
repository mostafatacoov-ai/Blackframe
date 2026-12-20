import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { pagePath } from '@/config/pages';
import { whatsappLink, type Locale } from '@/config/site';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ContactLink } from '@/components/ui/ContactLink';
import { PrintGlyph } from '@/components/ui/PrintGlyph';
import { PrinterIllustration } from '@/components/ui/PrinterIllustration';
import { PrinterStage } from '@/components/ui/PrinterStage';
import { WhatsAppIcon } from '@/components/ui/icons';

const FORMATS = ['STL', 'OBJ', '3MF', 'STEP'];

interface PrintingProps {
  lang: Locale;
  dict: Dictionary['printing'];
  page: Dictionary['printing_page'];
  /** On the page about 3D printing: the word for "Home". Elsewhere this is one section of many. */
  home?: string;
}

export function Printing({ lang, dict, page, home }: PrintingProps) {
  const wa = whatsappLink(dict.whatsapp_message);
  const [Title, Part, Item] = home ? (['h1', 'h2', 'h3'] as const) : (['h2', 'h3', 'h4'] as const);
  const foldReveal = home ? '' : 'reveal';

  return (
    <section id="printing" className={`section isolate overflow-hidden ${home ? '!pt-32 lg:!pt-36' : 'border-t border-white/[0.06]'}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(620px_480px_at_85%_12%,rgba(245,158,11,0.08),transparent_70%)]"
      />

      <div className="container-x">
        {home && <Breadcrumb lang={lang} home={home} here={page.crumb} />}
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6 xl:pe-6">
            <div className={foldReveal}>
              <p className="eyebrow">{dict.eyebrow}</p>
              <Title className="heading-lg mt-5 text-balance">{home ? page.title : dict.title}</Title>
              <p className="mt-6 text-lg leading-relaxed text-zinc-300">{home ? page.p1 : dict.p1}</p>
              <p className="mt-4 leading-relaxed text-zinc-400">{dict.p2}</p>
            </div>

            <div className={`${foldReveal} mt-8`}>
              <p className="text-sm text-zinc-400">{dict.files_label}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {FORMATS.map((format) => (
                  <li key={format} className="chip font-mono text-[13px] text-zinc-200">
                    {format}
                  </li>
                ))}
                <li className="chip border-dashed text-[13px] text-zinc-200">{dict.files_other}</li>
              </ul>
            </div>

            <div className={`${foldReveal} mt-9 flex flex-col gap-3 sm:flex-row`}>
              <ContactLink preset="print3d" className="btn-primary group">
                {dict.btn_form}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </ContactLink>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                  {dict.btn_whatsapp}
                </a>
              )}
            </div>
          </div>

          <div className={`${foldReveal} lg:col-span-6`}>
            <PrinterStage label={dict.scene_label} pauseLabel={dict.pause} playLabel={dict.play}>
              <PrinterIllustration className="h-full w-full" />
            </PrinterStage>
          </div>
        </div>

        {/* Kinds of geometry */}
        <div className="mt-20 lg:mt-28">
          <Part className="reveal font-display text-2xl font-bold text-white sm:text-3xl">{dict.like_title}</Part>
          <ul className="reveal mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-3 xl:grid-cols-6">
            {dict.like_items.map((item) => (
              <li key={item.id} className="bg-background p-5 sm:p-6">
                <PrintGlyph id={item.id} className="h-12 w-12 text-brand-accent" />
                <Item className="mt-5 font-display text-base font-semibold text-white">{item.title}</Item>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{item.text}</p>
              </li>
            ))}
          </ul>
          <div className="reveal mt-6 flex flex-wrap items-center gap-2">
            <p className="me-2 text-sm text-zinc-400">{dict.uses_title}</p>
            <ul className="flex flex-wrap gap-2">
              {dict.uses.map((use) => (
                <li key={use} className="chip text-[13px]">
                  {use}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Steps */}
        <div className="mt-20 lg:mt-24">
          <Part className="reveal font-display text-2xl font-bold text-white sm:text-3xl">{dict.steps_title}</Part>
          <ol className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {dict.steps.map((step, i) => (
              <li
                key={step.title}
                className="reveal border-t border-white/15 pt-5"
                style={{ '--reveal-delay': `${i * 90}ms` } as React.CSSProperties}
              >
                <span aria-hidden="true" className="font-mono text-sm font-semibold text-brand-accent">
                  {i + 1}
                </span>
                <Item className="mt-3 font-display text-lg font-semibold text-white">{step.title}</Item>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.text}</p>
              </li>
            ))}
          </ol>
          {!home && (
            <Link
              href={pagePath(lang, 'printing')}
              className="reveal mt-12 inline-flex items-center gap-2 font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-brand-accent"
            >
              {page.more_link}
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
