'use client';

import type { MouseEvent, ReactNode } from 'react';
import { CONTACT_FORM_ID, presetHref, sendPreset, type ContactPreset } from '@/components/ui/contact-preset';

/** A link to the contact form that also fills in what the visitor is asking for. */
export function ContactLink({
  preset,
  className,
  children,
}: {
  preset: ContactPreset;
  className?: string;
  children: ReactNode;
}) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Leave "open in a new tab" and the like to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const form = document.getElementById(CONTACT_FORM_ID);
    if (!form || !sendPreset(preset)) return;

    event.preventDefault();
    const hash = `#${CONTACT_FORM_ID}`;
    // Adds a step to the history, so that Back returns here. The same hash twice wouldn't scroll.
    if (window.location.hash !== hash) window.location.hash = hash;
    else form.scrollIntoView();
    form.focus({ preventScroll: true });
  };

  return (
    <a href={presetHref(preset)} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
