import 'server-only';
import { siteConfig } from '@/config/site';
import { SERVICE_TYPES, labelOf, requestRef } from '@/lib/crm/constants';
import { internationalDigits } from '@/lib/crm/phone';

export interface AlertRequest {
  /** Null when the request could not be stored; the alert is then the only copy. */
  id: number | null;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  type: string;
  is24h: boolean;
  message: string | null;
  extra: Record<string, string>;
}

export interface AlertMessage {
  /** Values for the Meta template, in order. */
  parameters: string[];
  /** Completes the template button's link to the request. */
  buttonSuffix: string;
  /** Full plain text version. */
  text: string;
  /** Version without client details, for services that shouldn't see them. */
  privateText: string;
  /** Whether `parameters` hold everything the client wrote, with nothing cut off. */
  complete: boolean;
  /** Trusted CRM URL for interactive buttons (never parsed from untrusted text). */
  crmUrl: string | null;
  /** Trusted WhatsApp reply URL for interactive buttons (never parsed from untrusted text). */
  replyUrl: string | null;
}

const REQUESTS_URL = `${siteConfig.url}/admin/requests/`;

/** Submitted to Meta from the settings page. Placeholders match `parameters` below. */
export const ALERT_TEMPLATE = {
  category: 'UTILITY',
  components: [
    {
      type: 'BODY',
      text: [
        'A new request was submitted on your website.',
        '',
        'Reference: {{1}}',
        'Service: {{2}}',
        'Client: {{3}}',
        'Contact: {{4}}',
        'Details: {{5}}',
        '',
        'Open the request in your CRM to see everything and reply.',
      ].join('\n'),
      example: {
        body_text: [
          [
            'R-0042',
            'Website (24-hour offer)',
            'Sara Ali, Example Trading',
            '+20 100 000 0000, sara@example.com',
            'We need a five-page company website in Arabic and English.',
          ],
        ],
      },
    },
    {
      type: 'BUTTONS',
      buttons: [{ type: 'URL', text: 'Open request', url: `${REQUESTS_URL}{{1}}`, example: [`${REQUESTS_URL}42`] }],
    },
  ],
} as const;

/** Template values can't be empty or contain line breaks, tabs or long runs of spaces. */
const inline = (value: string, max: number) => {
  const flat = value.replace(/\s+/g, ' ').trim() || '-';
  const chars = Array.from(flat);
  return chars.length > max ? `${chars.slice(0, max - 1).join('')}…` : flat;
};

export function buildAlert(request: AlertRequest): AlertMessage {
  const ref = request.id === null ? 'Not saved in the CRM' : requestRef(request.id);
  const service = `${labelOf(SERVICE_TYPES, request.type)}${request.is24h ? ' (24-hour offer)' : ''}`;
  const who = [request.name, request.company].filter(Boolean).join(', ');
  const contact = [request.phone, request.email].filter(Boolean).join(', ');
  const extras = Object.entries(request.extra).map(([label, value]) => `${label}: ${value}`);
  const details = [...extras, request.message ?? ''].filter(Boolean).join(' | ');
  const digits = request.phone ? internationalDigits(request.phone) : null;
  const replyUrl = digits ? `https://wa.me/${digits}` : null;
  const crmUrl = request.id === null ? null : `${REQUESTS_URL}${request.id}`;

  const text = [
    `*${request.is24h ? '⚡ New 24-hour request' : 'New request'}* ${ref}`,
    '',
    `*Service:* ${service}`,
    `*Client:* ${inline(who, 200)}`,
    request.phone ? `*Phone:* ${inline(request.phone, 60)}` : null,
    request.email ? `*Email:* ${inline(request.email, 190)}` : null,
    ...Object.entries(request.extra).map(([label, value]) => `*${label}:* ${inline(value, 300)}`),
    '',
    (request.message ?? '').slice(0, 1500),
    '',
    replyUrl ? `Reply: ${replyUrl}` : null,
    crmUrl ? `CRM: ${crmUrl}` : null,
  ]
    .filter((line) => line !== null)
    .join('\n');

  // The rendered template has to stay under 1,024 characters.
  const parameters = [inline(ref, 30), inline(service, 60), inline(who, 120), inline(contact, 160), inline(details, 400)];

  return {
    parameters,
    complete: [who, contact, details].every((value, i) => inline(value, Infinity) === parameters[i + 2]),
    // Meta doesn't accept an empty value; the CRM sends unknown ids to the request list.
    buttonSuffix: request.id === null ? 'all' : String(request.id),
    crmUrl,
    replyUrl,
    text,
    privateText: [
      `*${request.is24h ? '⚡ New 24-hour request' : 'New request'}* ${ref}`,
      `Service: ${service}`,
      request.id === null ? 'Check your website messages.' : `${REQUESTS_URL}${request.id}`,
    ].join('\n'),
  };
}
