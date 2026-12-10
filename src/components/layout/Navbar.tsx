'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { siteConfig, whatsappLink, type Locale } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { SectionLink } from '@/components/ui/SectionLink';
import { WhatsAppIcon } from '@/components/ui/icons';

const SECTIONS = ['services', 'work', 'printing', 'about', 'process', 'contact'] as const;

interface NavbarProps {
  lang: Locale;
  nav: Dictionary['navbar'];
  common: Dictionary['common'];
}

export function Navbar({ lang, nav, common }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const progressRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const otherLang: Locale = lang === 'en' ? 'ar' : 'en';
  const wa = whatsappLink(common.whatsapp_message);

  // Header background + reading progress bar.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 16);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        if (y < 200) setActive('');
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Highlight the section currently in view. The menu stays when another page opens, so it looks again then.
  useEffect(() => {
    setActive('');
    setOpen(false);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    // The offer has no menu entry, but switching language there should still return to it.
    ['offer', ...SECTIONS].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname]);

  // Mobile menu: lock scroll, close on Escape or when resizing to desktop.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  // Switching language keeps the visitor on the same page and section.
  const switchHref = `/${otherLang}${pathname.replace(/^\/[^/]+/, '')}${active ? `#${active}` : ''}`;

  // Right away: the page can't scroll to the section while the menu locks it.
  const closeMenu = () => flushSync(() => setOpen(false));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        // No backdrop-filter while the menu is open: it would trap the fixed menu inside the header.
        open
          ? 'border-b border-white/[0.08] bg-background'
          : scrolled
            ? 'border-b border-white/[0.08] bg-background/80 backdrop-blur-xl'
            : 'border-b border-transparent'
      }`}
    >
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
        <Logo lang={lang} imageClassName="h-11 w-auto" />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 backdrop-blur">
            {SECTIONS.map((id) => (
              <li key={id}>
                <SectionLink
                  lang={lang}
                  id={id}
                  aria-current={active === id ? 'true' : undefined}
                  className={`block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    active === id ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {nav[id]}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={switchHref}
            hrefLang={otherLang}
            lang={otherLang}
            aria-label={common.switch_lang}
            className="grid h-10 min-w-10 place-items-center rounded-full border border-white/10 px-3 text-sm font-semibold text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
          >
            {/* Named in the other language, so it needs that language's typeface. */}
            <span className={`hidden sm:inline ${otherLang === 'ar' ? 'font-arabic' : ''}`}>{common.lang_name}</span>
            <span className={`sm:hidden ${otherLang === 'ar' ? 'font-arabic' : ''}`}>{common.lang_short}</span>
          </a>
          <SectionLink lang={lang} id="contact" className="btn-primary hidden px-5 py-2.5 lg:inline-flex">
            {nav.start_project}
          </SectionLink>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? common.close_menu : common.open_menu}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-zinc-200 transition-colors hover:border-white/30 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Reading progress */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px">
        <div
          ref={progressRef}
          className="h-full origin-left bg-gradient-to-r from-amber-400 to-sky-400 rtl:origin-right"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[var(--header-h)] overflow-y-auto bg-background lg:hidden"
      >
        <nav aria-label="Mobile" className="container-x flex min-h-full flex-col py-8">
          <ul className="space-y-1">
            {SECTIONS.map((id, i) => (
              <li key={id} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                <SectionLink
                  lang={lang}
                  id={id}
                  onClick={closeMenu}
                  className="flex items-baseline gap-4 border-b border-white/[0.06] py-4 font-display text-3xl font-semibold text-white"
                >
                  <span className="font-mono text-xs text-brand-accent">0{i + 1}</span>
                  {nav[id]}
                </SectionLink>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-3 pt-10">
            <SectionLink lang={lang} id="contact" onClick={closeMenu} className="btn-primary w-full">
              {nav.start_project}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </SectionLink>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full">
                <WhatsAppIcon className="h-5 w-5" />
                {common.whatsapp}
              </a>
            )}
            <a href={`mailto:${siteConfig.email}`} dir="ltr" className="block pt-2 text-center text-sm text-zinc-400">
              {siteConfig.email}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
