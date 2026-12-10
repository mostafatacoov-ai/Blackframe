'use client';

import type { MouseEvent, ReactNode } from 'react';
import type { Locale } from '@/config/site';

/**
 * A link to a section of the home page that also works on the other pages. When the page that is open
 * has the section itself (they all end with the contact form, for example), it scrolls there instead.
 */
export function SectionLink({
  lang,
  id,
  className,
  onClick,
  children,
  ...rest
}: {
  lang: Locale;
  id: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
  'aria-current'?: 'true';
}) {
  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.();
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    // Adds a step to the history, so that Back returns here. The same hash twice wouldn't scroll.
    if (window.location.hash !== `#${id}`) window.location.hash = `#${id}`;
    else section.scrollIntoView();
  };

  return (
    <a href={`/${lang}#${id}`} onClick={go} className={className} {...rest}>
      {children}
    </a>
  );
}
