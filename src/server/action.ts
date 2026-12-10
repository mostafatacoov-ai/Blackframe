import 'server-only';
import { unstable_rethrow } from 'next/navigation';
import { failure, type ActionState } from '@/lib/crm/action-state';

/**
 * Wraps the body of every CRM server action. An unexpected error becomes a message on the
 * form, so nothing the person typed is lost. redirect() and notFound() still work.
 */
export async function runAction(work: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await work();
  } catch (error) {
    unstable_rethrow(error);
    console.error('[crm] Action failed:', error);
    return failure('Something went wrong and nothing was saved. Please try again.');
  }
}
