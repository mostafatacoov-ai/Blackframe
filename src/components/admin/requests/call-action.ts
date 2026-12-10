import { unstable_rethrow } from 'next/navigation';
import { failure, type ActionState, type FormAction } from '@/lib/crm/action-state';

/** Runs a server action from an event handler. Call it inside a transition. */
export async function callAction(action: FormAction, fields: Record<string, string | number>): Promise<ActionState> {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, String(value));
  try {
    return await action(null, form);
  } catch (error) {
    unstable_rethrow(error);
    return failure('The server could not be reached. Check your connection and try again.');
  }
}
