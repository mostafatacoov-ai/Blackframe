'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { whatsappLink } from '@/config/site';
import { WhatsAppIcon } from '@/components/ui/icons';

/** Floating WhatsApp button: appears after leaving the hero, and steps aside when the contact form is in view. */
export function FloatingWhatsApp({ label, message }: { label: string; message: string }) {
  const [pastHero, setPastHero] = useState(false);
  const [nearContact, setNearContact] = useState(false);
  const pathname = usePathname();
  const href = whatsappLink(message);

  useEffect(() => {
    setPastHero(false);
    setNearContact(false);
    const hero = document.querySelector('[data-hero="true"]');
    const contact = document.getElementById('contact');
    const observers: IntersectionObserver[] = [];

    if (hero && 'IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), { threshold: 0.15 });
      heroObs.observe(hero);
      observers.push(heroObs);
    } else {
      const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.5);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        observers.forEach((o) => o.disconnect());
      };
    }

    if (contact && 'IntersectionObserver' in window) {
      const contactObs = new IntersectionObserver(([entry]) => setNearContact(entry.isIntersecting), { threshold: 0.15 });
      contactObs.observe(contact);
      observers.push(contactObs);
    }

    return () => observers.forEach((o) => o.disconnect());
  }, [pathname]);

  if (!href) return null;
  const visible = pastHero && !nearContact;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`group fixed bottom-5 end-5 z-40 flex items-center rounded-full bg-[#25D366] p-3.5 text-black shadow-[0_10px_40px_-8px_rgba(37,211,102,0.6)] transition-[transform,opacity] duration-500 hover:scale-105 sm:bottom-7 sm:end-7 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
      }`}
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-500 group-hover:ms-3 group-hover:max-w-[12rem] group-hover:pe-1 group-focus-visible:ms-3 group-focus-visible:max-w-[12rem] group-focus-visible:pe-1 sm:inline">
        {label}
      </span>
    </a>
  );
}
