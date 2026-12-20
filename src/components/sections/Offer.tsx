import Link from 'next/link';
import { ArrowRight, Check, Hourglass } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { pagePath } from '@/config/pages';
import { whatsappLink, type Locale } from '@/config/site';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ContactLink } from '@/components/ui/ContactLink';
import { DayRing } from '@/components/ui/DayRing';
import { LiveBy } from '@/components/ui/LiveBy';
import { WhatsAppIcon } from '@/components/ui/icons';

interface OfferProps {
  lang: Locale;
  dict: Dictionary['offer'];
  page: Dictionary['offer_page'];
  /** On the page about the offer: the word for "Home". Elsewhere this is one section of many. */
  home?: string;
}

/** The 24-hour website. Shown while `offer24.enabled` is true in the site config. */
export function Offer({ lang, dict, page, home }: OfferProps) {
  const wa = whatsappLink(dict.whatsapp_message);
  const [Title, Part] = home ? (['h1', 'h2'] as const) : (['h2', 'h3'] as const);
  // Standalone subpage paints above-the-fold hero immediately for fast LCP.
  const foldReveal = home ? '' : 'reveal';

  return (
    <section id="offer" className={`section isolate overflow-hidden bg-gradient-to-b from-amber-500/[0.06] via-transparent to-transparent ${home ? '!pt-32 lg:!pt-36' : ''}`}>
      <div className="container-x">
        {home && <Breadcrumb lang={lang} home={home} here={page.crumb} />}
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className={foldReveal}>
              <p className="eyebrow">{dict.eyebrow}</p>
              <Title className="heading-lg mt-5 text-balance xl:text-[3.4rem]">
                {dict.title_ask} <span className="text-brand-accent">{dict.title_receive}</span>
              </Title>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">{dict.subtitle}</p>
            </div>

            <div className={`${foldReveal} mt-9 border-s-2 border-brand-accent ps-5`}>
              <p className="text-zinc-300">{dict.live_before}</p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-white sm:text-4xl">
                <LiveBy lang={lang} format={dict.live_format} fallback={dict.live_fallback} />
              </p>
              <p className="mt-2 text-sm text-zinc-400">{dict.live_note}</p>
            </div>

            <div className={`${foldReveal} mt-9 flex flex-col gap-3 sm:flex-row`}>
              <ContactLink preset="offer24" className="btn-primary group bg-brand-accent hover:bg-brand-accentHover">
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

          <div className={`${foldReveal} lg:order-first lg:col-span-6`}>
            <DayRing label={dict.plan_label} phases={dict.phases} rtl={lang === 'ar'} />
          </div>
        </div>

        {/* The deal, in the order it happens */}
        <div className="reveal mt-16 grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] lg:mt-20 lg:grid-cols-[1fr_1.15fr_1.3fr]">
          <div className="p-7 sm:p-9">
            <Part className="font-display text-xl font-semibold text-white">{dict.send_title}</Part>
            <ul className="mt-5 space-y-3 text-zinc-300">
              {dict.send_items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative border-y border-brand-accent/25 bg-brand-accent/[0.07] p-7 sm:p-9 lg:border-x lg:border-y-0">
            <StepArrow />
            <Hourglass aria-hidden="true" className="h-6 w-6 text-brand-accent" />
            <Part className="mt-4 font-display text-xl font-semibold text-white">{dict.clock_title}</Part>
            <p className="mt-3 leading-relaxed text-zinc-200">{dict.clock_text}</p>
          </div>

          <div className="relative p-7 sm:p-9">
            <StepArrow />
            <Part className="font-display text-xl font-semibold text-white">{dict.get_title}</Part>
            <ul className="mt-5 space-y-3 text-zinc-300">
              {dict.get_items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-brand-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="reveal mt-7 flex flex-col gap-x-10 gap-y-5 lg:flex-row lg:items-baseline lg:justify-between">
          <p className="leading-relaxed text-zinc-400">
            {dict.larger_text}{' '}
            <a href="#contact" className="font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-brand-accent">
              {dict.larger_link}
            </a>
          </p>
          {!home && (
            <Link
              href={pagePath(lang, 'offer')}
              className="inline-flex shrink-0 items-center gap-2 font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-brand-accent"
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

/** Sits on the edge between two steps: points down on phones, along the reading direction on desktop. */
function StepArrow() {
  return (
    <span
      aria-hidden="true"
      className="absolute end-7 top-0 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-brand-accent/40 bg-background text-brand-accent lg:-start-[1.125rem] lg:end-auto lg:top-11 lg:translate-y-0"
    >
      <ArrowRight className="h-4 w-4 rotate-90 lg:rotate-0 lg:rtl:rotate-180" />
    </span>
  );
}
