'use client';

import { useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * A select that acts on the choice. With a mouse or finger that happens at once. Browsers also report
 * a change for every arrow key press on a closed select, so with the keyboard a button confirms it.
 */
export function ChoiceSelect({
  id,
  label,
  value,
  options,
  placeholder,
  confirmLabel,
  onChoose,
  className,
}: {
  id?: string;
  /** Leave out when a <label> points at `id`. */
  label?: string;
  value: string;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
  confirmLabel: string;
  onChoose: (value: string, how: { confirmed: boolean }) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const select = useRef<HTMLSelectElement>(null);
  const byPointer = useRef(false);

  return (
    <div className="flex gap-2">
      <select
        ref={select}
        id={id}
        aria-label={label}
        value={draft ?? value}
        className={cn('crm-input min-w-0 flex-1', className)}
        onPointerDown={() => {
          byPointer.current = true;
        }}
        onKeyDown={() => {
          byPointer.current = false;
        }}
        onChange={(e) => {
          const next = e.target.value;
          if (!byPointer.current) return setDraft(next === value ? null : next);
          setDraft(null);
          if (next !== value) onChoose(next, { confirmed: false });
        }}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {draft !== null && draft !== value && (
        <button
          type="button"
          className={cn('crm-btn-secondary h-10', className)}
          onClick={() => {
            // This button is about to disappear: don't lose the place on the page with it.
            select.current?.focus();
            setDraft(null);
            onChoose(draft, { confirmed: true });
          }}
        >
          {confirmLabel}
        </button>
      )}
    </div>
  );
}
