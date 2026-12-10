import 'server-only';
import { siteConfig } from '@/config/site';
import { SERVICE_TYPES, labelOf, requestRef } from '@/lib/crm/constants';
import { isEmail } from '@/lib/email';
import { internationalDigits } from '@/lib/crm/phone';
import type { AlertRequest } from '../whatsapp/message';

export interface AlertEmail {
  subject: string;
  text: string;
  html: string;
  /** The client, so that answering the alert answers them. */
  replyTo: { name: string; address: string } | null;
}

const REQUESTS_URL = `${siteConfig.url}/admin/requests/`;

/** The form's check allows commas and quotes, which a mail header would read as more than one address. */
const PLAIN_ADDRESS = /^[^\s@,;:<>()[\]"\\]+@[^\s@,;:<>()[\]"\\]+$/;

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** One line, for a header. Line breaks there would start a new header. */
const oneLine = (value: string, max: number) => {
  const flat = value.replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim();
  const chars = Array.from(flat);
  return chars.length > max ? `${chars.slice(0, max - 1).join('')}…` : flat;
};

/** The whole request: the alert goes to the studio's own mailboxes, and is the copy to answer from. */
export function buildEmail(request: AlertRequest, { test = false }: { test?: boolean } = {}): AlertEmail {
  const ref = request.id === null ? null : requestRef(request.id);
  const service = `${labelOf(SERVICE_TYPES, request.type)}${request.is24h ? ' (24-hour offer)' : ''}`;
  const heading = test ? 'Test alert' : `${request.is24h ? 'New 24-hour request' : 'New request'}${ref ? ` ${ref}` : ''}`;
  const digits = request.phone ? internationalDigits(request.phone) : null;
  const crmUrl = request.id === null ? null : `${REQUESTS_URL}${request.id}`;

  const rows: [string, string][] = [
    ['Service', service],
    ['Name', request.name],
    ...(request.company ? [['Company', request.company] as [string, string]] : []),
    ...(request.email ? [['Email', request.email] as [string, string]] : []),
    ...(request.phone ? [['Phone', request.phone] as [string, string]] : []),
    ...Object.entries(request.extra),
  ];
  const message = (request.message ?? '').replace(/\r\n/g, '\n').trim();

  const notes = [
    request.id === null && !test
      ? 'The database could not be reached, so this request is NOT in the CRM. This email is the only copy.'
      : null,
    test ? 'This is a test from your CRM settings. Real alerts look like this one.' : null,
  ].filter((note): note is string => note !== null);

  const text = [
    heading,
    ...notes.map((note) => `\n${note}`),
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(message ? ['', 'Message:', message] : []),
    '',
    crmUrl ? `Open in the CRM: ${crmUrl}` : null,
    digits ? `Reply on WhatsApp: https://wa.me/${digits}` : null,
    request.email ? 'Reply to this email to answer the client.' : null,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const cell = 'padding:6px 0;vertical-align:top;font-size:14px;line-height:1.5';
  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escape(heading)}</title></head>
<body style="margin:0;padding:24px 12px;background:#f4f4f5;color:#18181b;font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px;padding:24px">
<p style="margin:0 0 4px;font-size:13px;color:#71717a">${escape(siteConfig.name)} CRM</p>
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3">${escape(heading)}</h1>
${notes.map((note) => `<p style="margin:0 0 16px;padding:10px 12px;border-radius:8px;background:#fef3c7;color:#78350f;font-size:14px">${escape(note)}</p>`).join('\n')}
<table role="presentation" style="width:100%;border-collapse:collapse">
${rows
  .map(
    ([label, value]) =>
      `<tr><td style="${cell};padding-right:16px;color:#71717a;white-space:nowrap">${escape(label)}</td><td dir="auto" style="${cell};word-break:break-word">${escape(value)}</td></tr>`
  )
  .join('\n')}
</table>
${message ? `<div dir="auto" style="margin:16px 0 0;padding:12px 14px;border-radius:8px;background:#f4f4f5;font-size:14px;line-height:1.6;white-space:pre-wrap;word-break:break-word">${escape(message)}</div>` : ''}
<p style="margin:20px 0 0">
${crmUrl ? `<a href="${escape(crmUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 16px;border-radius:8px;background:#f59e0b;color:#000000;font-weight:600;font-size:14px;text-decoration:none">Open in the CRM</a>` : ''}
${digits ? `<a href="https://wa.me/${digits}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 16px;border-radius:8px;border:1px solid #d4d4d8;color:#18181b;font-size:14px;text-decoration:none">Reply on WhatsApp</a>` : ''}
</p>
${request.email ? '<p style="margin:12px 0 0;font-size:13px;color:#71717a">Reply to this email to answer the client.</p>' : ''}
</div>
</body></html>`;

  return {
    subject: oneLine(test ? `Test alert from your ${siteConfig.name} CRM` : `${heading}: ${service}, ${request.name}`, 150),
    text,
    html,
    replyTo:
      request.email && isEmail(request.email) && PLAIN_ADDRESS.test(request.email)
        ? { name: oneLine(request.name, 80), address: request.email }
        : null,
  };
}
