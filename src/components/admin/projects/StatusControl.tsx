'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { LoaderCircle } from 'lucide-react';
import { changeProjectStatus } from '@/app/admin/(crm)/projects/actions';
import { AREAS, statusesIn, type Area } from '@/lib/crm/areas';
import { findOption, isOneOf, type ProjectStatus } from '@/lib/crm/constants';
import { cn } from '@/lib/cn';
import { useQuickAction } from '../tasks/useQuickAction';
import { toneDot } from '../ui';

/** Changes a project's status without opening the form. Saves as soon as a choice is made. */
export function StatusControl({ area, id, status }: { area: Area; id: number; status: ProjectStatus }) {
  const statuses = statusesIn(area);
  const [choice, setChoice] = useState<ProjectStatus | null>(null);
  const [pending, startTransition] = useTransition();
  const run = useQuickAction(changeProjectStatus);
  const byKeyboard = useRef(false);
  const waiting = useRef<{ timer: number; next: ProjectStatus } | null>(null);
  const shown = choice ?? status;

  const save = (next: ProjectStatus) => {
    if (waiting.current) window.clearTimeout(waiting.current.timer);
    waiting.current = null;
    startTransition(async () => {
      // Takes effect when the transition ends: the choice then gives way to what the server says.
      setChoice(null);
      await run({ id, status: next });
    });
  };

  useEffect(
    () => () => {
      if (waiting.current) window.clearTimeout(waiting.current.timer);
    },
    []
  );

  return (
    <span className="relative inline-flex items-center">
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute start-3 h-2 w-2 rounded-full',
          toneDot(findOption(statuses, shown).tone)
        )}
      />
      <select
        aria-label={`${AREAS[area].project} status`}
        aria-busy={pending}
        value={shown}
        onPointerDown={() => (byKeyboard.current = false)}
        onKeyDown={() => (byKeyboard.current = true)}
        onChange={(event) => {
          const next = event.target.value;
          if (!isOneOf(statuses, next)) return;
          setChoice(next);
          if (!byKeyboard.current) return save(next);
          // Arrow keys step through the statuses one by one: wait until the person has arrived.
          if (waiting.current) window.clearTimeout(waiting.current.timer);
          waiting.current = { next, timer: window.setTimeout(() => save(next), 1000) };
        }}
        onBlur={() => waiting.current && save(waiting.current.next)}
        className="crm-input h-9 w-auto ps-8 font-medium"
      >
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {pending && <LoaderCircle aria-hidden className="ms-2 h-4 w-4 animate-spin text-zinc-400" />}
    </span>
  );
}
