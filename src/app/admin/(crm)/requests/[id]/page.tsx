import { redirect } from 'next/navigation';
import { redirectToRecord, type RecordRedirectProps } from '@/server/record-redirect';

/** The address in WhatsApp alerts. The template at Meta has it built in: don't move this page. */
export default async function RequestRedirect(props: RecordRedirectProps) {
  // The alert for a request that could not be saved links to /admin/requests/all.
  if ((await props.params).id === 'all') redirect('/admin');
  return redirectToRecord('requests', props);
}
