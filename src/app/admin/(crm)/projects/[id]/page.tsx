import { redirectToRecord, type RecordRedirectProps } from '@/server/record-redirect';

export default function ProjectRedirect(props: RecordRedirectProps) {
  return redirectToRecord('projects', props);
}
