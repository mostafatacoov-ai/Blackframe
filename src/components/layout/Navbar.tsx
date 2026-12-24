'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { blogIndexPath } from '@/config/blog';
import { siteConfig, whatsappLink, type Locale } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { SectionLink } from '@/components/ui/SectionLink';
import { WhatsAppIcon } from '@/components/ui/icons';
import { SocialLinks } from '@/components/ui/SocialLinks';

const SECTIONS = ['services', 'work', 'printing', 'about', 'process', 'contact'] as const;
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface NavbarProps {
  lang: Locale;
  nav: Dictionary['navbar'];
  common: Dictionary['common'];
  social: Dictionary['footer']['social'];
}

export function Navbar({ lang, nav, common, social }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const pathname = usePathname();
  const otherLang: Locale = lang === 'en' ? 'ar' : 'en';
  const wa = whatsappLink(common.whatsapp_message);
  const onBlog = pathname === blogIndexPath(lang) || pathname.startsWith(`${blogIndexPath(lang)}/`);

  // Header background + reading progress bar with cached document height (no per-scroll layout read).
  useEffect(() => {
    let frame = 0;
    let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const measure = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      if (progressRef.current) {
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (y < 200) setActive('');
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(document.documentElement);
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [pathname]);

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

  // Mobile menu: lock scroll, inert background landmarks, trap Tab focus, restore focus on close.
  useEffect(() => {
    const main = document.getElementById('main');
    const footer = document.querySelector('footer');
    if (!open) {
      if (wasOpen.current) {
        wasOpen.current = false;
        toggleRef.current?.focus();
      }
      return;
    }
    wasOpen.current = true;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    main?.setAttribute('inert', '');
    footer?.setAttribute('inert', '');

    // Focus the first navigation link inside the drawer.
    menuRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !headerRef.current) return;
      const items = Array.from(headerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = previous;
      main?.removeAttribute('inert');
      footer?.removeAttribute('inert');
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  // Switching language keeps the visitor on the same page and section.
  const switchHref = `/${otherLang}${pathname.replace(/^\/[^/]+/, '')}${active ? `#${active}` : ''}`;

  // Right away: the page can't scroll to the section while the menu locks it.
  const closeMenu = () => {
    wasOpen.current = false;
    flushSync(() => setOpen(false));
  };

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
        // No backdrop-filter while the menu is open: it would trap the fixed menu inside the header.
        open
          ? 'border-b border-white/[0.08] bg-background'
          : scrolled
            ? 'border-b border-white/[0.08] bg-background/80 backdrop-blur-xl'
            : 'border-b border-transparent'
      }`}
    >
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
        <Logo lang={lang} eager imageClassName="h-11 w-auto" />

        <nav aria-label={common.nav_main} className="hidden lg:block">
          <ul className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 backdrop-blur">
            {SECTIONS.map((id) => (
              <li key={id}>
                <SectionLink
                  lang={lang}
                  id={id}
                  aria-current={active === id ? 'true' : undefined}
                  className={`block rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    active === id ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {nav[id]}
                </SectionLink>
              </li>
            ))}
            <li>
              <Link
                href={blogIndexPath(lang)}
                aria-current={onBlog ? 'page' : undefined}
                className={`block rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                  onBlog ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {nav.blog}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={switchHref}
            hrefLang={otherLang}
            lang={otherLang}
            aria-label={common.switch_lang}
            className="grid h-10 min-w-10 place-items-center rounded-full border border-white/15 px-3 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/35 hover:text-white"
          >
            {/* Named in the other language, so it needs that language's typeface. */}
            <span className={`hidden sm:inline ${otherLang === 'ar' ? 'font-arabic' : ''}`}>{common.lang_name}</span>
            <span className={`sm:hidden ${otherLang === 'ar' ? 'font-arabic' : ''}`}>{common.lang_short}</span>
          </a>
          <SectionLink lang={lang} id="contact" className="btn-primary hidden px-5 py-2.5 lg:inline-flex">
            {nav.start_project}
          </SectionLink>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? common.close_menu : common.open_menu}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-zinc-200 transition-colors hover:border-white/35 lg:hidden"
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
        ref={menuRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={common.nav_mobile}
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[var(--header-h)] overflow-y-auto bg-background lg:hidden"
      >
        <nav aria-label={common.nav_mobile} className="container-x flex min-h-full flex-col py-8">
          <ul className="space-y-1">
            {SECTIONS.map((id, i) => (
              <li key={id} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                <SectionLink
                  lang={lang}
                  id={id}
                  onClick={closeMenu}
                  aria-current={active === id ? 'true' : undefined}
                  className={`flex items-baseline gap-4 border-b border-white/[0.06] py-4 font-display text-3xl font-semibold transition-colors ${
                    active === id ? 'text-brand-accent' : 'text-white hover:text-brand-accent'
                  }`}
                >
                  <span className="font-mono text-xs text-brand-accent">0{i + 1}</span>
                  {nav[id]}
                </SectionLink>
              </li>
            ))}
            <li className="animate-fade-up" style={{ animationDelay: `${SECTIONS.length * 50}ms` }}>
              <Link
                href={blogIndexPath(lang)}
                onClick={closeMenu}
                aria-current={onBlog ? 'page' : undefined}
                className={`flex items-baseline gap-4 border-b border-white/[0.06] py-4 font-display text-3xl font-semibold transition-colors ${
                  onBlog ? 'text-brand-accent' : 'text-white hover:text-brand-accent'
                }`}
              >
                <span className="font-mono text-xs text-brand-accent">0{SECTIONS.length + 1}</span>
                {nav.blog}
              </Link>
            </li>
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
            <a href={`mailto:${siteConfig.email}`} dir="ltr" className="block py-2 text-center text-sm text-zinc-400 hover:text-white">
              {siteConfig.email}
            </a>
            <SocialLinks labels={social} className="justify-center pt-1" onNavigate={closeMenu} />
          </div>
        </nav>
      </div>
    </header>
  );
}
