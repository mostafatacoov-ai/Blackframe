'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { formatDuration } from './deadline';

/**
 * Time left until a deadline, kept up to date while the page is open. Both moments are in
 * milliseconds. `now` comes from the server, so that its HTML and the first render here agree.
 */
export function Countdown({ deadline, now }: { deadline: number; now: number }) {
  const [current, setCurrent] = useState(now);

  useEffect(() => {
    const update = () => setCurrent(Date.now());
    update();
    const timer = window.setInterval(update, 60_000);
    // Phones stop timers while the screen is off.
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const left = deadline - current;
  const overdue = left < 0;
  return (
    <span
      role="timer"
      className={cn(
        'font-display text-2xl font-semibold tabular-nums tracking-tight',
        overdue ? 'text-rose-300' : 'text-white'
      )}
    >
      {overdue ? `Overdue by ${formatDuration(left)}` : `${formatDuration(left)} left`}
    </span>
  );
}
