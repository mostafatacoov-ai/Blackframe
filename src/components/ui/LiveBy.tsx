'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '@/config/site';

const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

/** Latin digits in both languages, like the rest of the site. */
const FORMAT_LOCALE: Record<Locale, string> = { en: 'en-US', ar: 'ar-EG-u-nu-latn' };

/**
 * The time 24 hours from now, by the visitor's clock and in their time zone. The server can't know either,
 * so it renders `fallback` ("this time tomorrow"), which is the same moment in words.
 */
export function LiveBy({ lang, format, fallback }: { lang: Locale; format: string; fallback: string }) {
  const [due, setDue] = useState<Date | null>(null);

  useEffect(() => {
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      setDue(new Date(now + DAY));
      timer = window.setTimeout(update, MINUTE - (now % MINUTE) + 20);
    };
    // Timers sleep with the device: catch up as soon as the page is looked at again.
    const onVisibility = () => document.visibilityState === 'visible' && update();
    update();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  if (!due) return <>{fallback}</>;

  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(FORMAT_LOCALE[lang], options).format(due);
  return (
    <time dateTime={due.toISOString()}>
      {format
        .replace('{day}', part({ weekday: 'long' }))
        .replace('{time}', part({ hour: 'numeric', minute: '2-digit' }))}
    </time>
  );
}
