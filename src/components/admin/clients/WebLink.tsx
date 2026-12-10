import { ExternalLink } from 'lucide-react';

/** A web address typed by someone. Only http and https become links, so javascript: and the like stay plain text. */
export function WebLink({ url }: { url: string | null }) {
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) return <span dir="ltr">{url}</span>;
  return (
    <a href={url} target="_blank" rel="noreferrer noopener" dir="ltr" className="crm-link break-all">
      {url.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
      <ExternalLink aria-hidden className="ms-1.5 inline h-3.5 w-3.5 align-[-2px]" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
