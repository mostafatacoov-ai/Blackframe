'use client';

import { useState } from 'react';
import Link from '@/components/admin/Link';
import { Checkbox, useFormErrors } from '../form';
import { Notice } from '../ui';

/** Appears when the server finds a client with the same email or phone, and lets the person save anyway. */
export function DuplicateWarning({ confirmLabel }: { confirmLabel: string }) {
  const { duplicate, duplicateIds } = useFormErrors();
  // Remembered, because the next answer from the server may be about another field.
  const [shown, setShown] = useState({ text: '', ids: '' });
  if (duplicate && duplicateIds && (duplicate !== shown.text || duplicateIds !== shown.ids)) {
    setShown({ text: duplicate, ids: duplicateIds });
  }
  if (!shown.ids) return null;

  const ids = shown.ids.split(',');
  return (
    <Notice tone="warning" title="Is this a duplicate?">
      <p>{shown.text}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {ids.map((id, i) => (
          <Link key={id} href={`/admin/clients/${id}`} target="_blank" className="crm-link">
            Open the existing client{ids.length > 1 ? ` ${i + 1}` : ''} in a new tab
          </Link>
        ))}
      </p>
      <Checkbox
        key={shown.ids}
        name="acceptDuplicates"
        value={shown.ids}
        aria-invalid={Boolean(duplicate)}
        label={confirmLabel}
        className="mt-3"
      />
    </Notice>
  );
}
