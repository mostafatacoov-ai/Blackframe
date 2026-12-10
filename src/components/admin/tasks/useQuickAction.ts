'use client';

import { unstable_rethrow } from 'next/navigation';
import type { FormAction } from '@/lib/crm/action-state';
import { useToast } from '../toast';

/** Runs a server action for a control that has no form around it. Call the result inside startTransition. */
export function useQuickAction(action: FormAction) {
  const toast = useToast();
  return async (fields: Record<string, string | number>) => {
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) form.set(name, String(value));
    try {
      const result = await action(null, form);
      if (result.message) toast(result.ok, result.message);
    } catch (error) {
      unstable_rethrow(error);
      toast(false, 'The server could not be reached. Check your connection and try again.');
    }
  };
}
