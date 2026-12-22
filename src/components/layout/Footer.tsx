import Link from 'next/link';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { blogIndexPath } from '@/config/blog';
import { servicePath } from '@/config/services';
import { pagePath } from '@/config/pages';
import { offer24, siteConfig, socialLinks, whatsappLink, type Locale } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { SectionLink } from '@/components/ui/SectionLink';
import { SocialLinks } from '@/components/ui/SocialLinks';

interface FooterProps {
  lang: Locale;
  dict: Dictionary['footer'];
  nav: Dictionary['navbar'];
  services: Dictionary['services']['items'];
}

const SECTIONS = ['services', 'work', 'printing', 'about', 'process', 'contact'] as const;

const LINK = 'text-zinc-400 transition-colors hover:text-white';

/** Services that have a page of their own; the rest still point at the services section. */
const FOOTER_SERVICE_SLUGS: Record<string, string> = {
  website: 'website-design',
  ecommerce: 'ecommerce-website',
  webapp: 'web-app-development',
  mobile: 'mobile-app-development',
  uiux: 'ui-ux-design',
  support: 'hosting-and-support',
};

export function Footer({ lang, dict, nav, services }: FooterProps) {
  const socials = socialLinks;
  const wa = whatsappLink();

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-black">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-80 bg-[radial-gradient(640px_280px_at_50%_0%,rgba(245,158,11,0.09),transparent_70%)]"
      />

      <div className="container-x relative">
        {/* Big closing call to action */}
        <SectionLink
          lang={lang}
          id="contact"
          className="group flex flex-wrap items-center justify-between gap-6 border-b border-white/[0.08] py-14 sm:py-20"
        >
          <span className="font-display text-4xl font-bold tracking-tight text-white transition-colors group-hover:text-brand-accent sm:text-6xl lg:text-7xl">
            {dict.big_cta}
          </span>
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-white/15 text-white transition-all duration-500 group-hover:rotate-45 group-hover:border-brand-accent group-hover:bg-brand-accent group-hover:text-black sm:h-20 sm:w-20">
            <ArrowUpRight className="h-7 w-7 rtl:-scale-x-100" />
          </span>
        </SectionLink>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo lang={lang} imageClassName="h-16 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-zinc-400">{dict.tagline}</p>
            {socials.length > 0 && (
              <>
                <h2 className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                  {dict.follow}
                </h2>
                <SocialLinks labels={dict.social} className="mt-3" />
              </>
            )}
          </div>

          <FooterColumn title={dict.explore} className="lg:col-span-2">
            {SECTIONS.map((id) => (
              <li key={id}>
                <SectionLink lang={lang} id={id} className={LINK}>
                  {nav[id]}
                </SectionLink>
              </li>
            ))}
            <li>
              <Link href={blogIndexPath(lang)} className={LINK}>
                {dict.blog}
              </Link>
            </li>
          </FooterColumn>

          <FooterColumn title={dict.services} className="lg:col-span-3">
            {services.map((s) => (
              <li key={s.id}>
                {s.id === 'print3d' ? (
                  <Link href={pagePath(lang, 'printing')} className={LINK}>
                    {s.title}
                  </Link>
                ) : FOOTER_SERVICE_SLUGS[s.id] ? (
                  <Link href={servicePath(lang, FOOTER_SERVICE_SLUGS[s.id])} className={LINK}>
                    {s.title}
                  </Link>
                ) : (
                  <SectionLink lang={lang} id="services" className={LINK}>
                    {s.title}
                  </SectionLink>
                )}
              </li>
            ))}
            {offer24.enabled && (
              <li>
                <Link href={pagePath(lang, 'offer')} className={LINK}>
                  {dict.offer24}
                </Link>
              </li>
            )}
          </FooterColumn>

          <FooterColumn title={dict.contact} className="lg:col-span-3">
            <li>
              <a href={`mailto:${siteConfig.email}`} dir="ltr" className="text-zinc-400 transition-colors hover:text-white">
                {siteConfig.email}
              </a>
            </li>
            <li>
              <a href={siteConfig.phoneHref} dir="ltr" className="text-zinc-400 transition-colors hover:text-white">
                {siteConfig.phoneDisplay}
              </a>
            </li>
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="text-zinc-400 transition-colors hover:text-white">
                  WhatsApp
                </a>
              </li>
            )}
          </FooterColumn>
        </div>

        {/* Extra end/bottom space keeps the floating WhatsApp button clear of these links. */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pb-24 pt-8 text-xs text-zinc-400 sm:flex-row sm:pb-8 sm:pe-24">
          <p>
            &copy; {new Date().getFullYear()} {dict.rights}
          </p>
          <div className="flex items-center gap-8">
            <Link href={pagePath(lang, 'privacy')} className="py-1.5 transition-colors hover:text-white">
              {dict.privacy}
            </Link>
            <a href="#top" className="inline-flex items-center gap-2 py-1.5 transition-colors hover:text-white">
              {dict.back_to_top}
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">{title}</h2>
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  );
}
