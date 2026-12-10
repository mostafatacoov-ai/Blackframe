'use client';

import { useCallback, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import type { ActionState, FormAction } from '@/lib/crm/action-state';
import { ActionForm, SubmitButton } from '../form';
import { useToast } from '../toast';

/**
 * A button, with any fields in front of it, whose answer stays on the page. Errors from Meta are
 * long, and have to be read or copied at leisure.
 */
export function ResultForm({ action, label, children }: { action: FormAction; label: string; children?: ReactNode }) {
  const toast = useToast();
  const [result, setResult] = useState<ActionState | null>(null);

  const run: FormAction = useCallback(
    async (state, form) => {
      // Without the message, or ActionForm would show an error as a toast as well.
      const { message, ...answer } = await action(state, form);
      setResult({ ...answer, message });
      // Also as a toast: the page may no longer have this button once it has worked.
      if (answer.ok && message) toast(true, message);
      return answer;
    },
    [action, toast]
  );

  return (
    <ActionForm action={run} label={label}>
      {children}
      <SubmitButton variant="secondary">{label}</SubmitButton>
      <div role="status">
        {result?.message && (
          <p dir="auto" className={`mt-3 break-words text-start text-sm ${result.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
            {result.message}
          </p>
        )}
      </div>
    </ActionForm>
  );
}

/** Loads the page's data again, for something that changes outside the CRM. */
export function RefreshButton({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => router.refresh())} className="crm-btn-secondary">
      {pending && <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
