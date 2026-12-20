import type { Tone } from '@/lib/crm/constants';
import type { NotificationStatus } from '@/server/notifications';
import type { EmailSettings, WhatsAppSettings } from '@/server/settings';

// Words for the WhatsApp settings. No credentials in here: only whether there are any.

/** What an access token may consist of. hideTokens() in server/whatsapp/providers.ts relies on it. */
export const TOKEN = /^[A-Za-z0-9_|.-]{30,1000}$/;

/** What still has to be filled in before alerts can be sent. */
export function missingDetails(s: WhatsAppSettings): string[] {
  const needed: [string, string][] =
    s.provider === 'telegram'
      ? [
          ['the Telegram bot token', s.telegramBotToken],
          ['the Telegram chat ID', s.telegramChatId],
        ]
      : s.provider === 'meta'
        ? [
            ['the phone number ID', s.phoneNumberId],
            ['the access token', s.token],
          ]
        : s.provider === 'greenapi'
          ? [
              ['the Green API Instance ID', s.greenInstanceId],
              ['the Green API token', s.greenApiToken],
            ]
          : s.provider === 'callmebot'
            ? [['the API key', s.callmebotKey]]
            : [];
  if (s.provider !== 'none' && s.provider !== 'telegram') {
    needed.unshift(['the number that receives the alerts', s.recipient]);
  }
  return needed.filter(([, value]) => !value).map(([label]) => label);
}

/** The same for email alerts. */
export function missingEmailDetails(s: EmailSettings): string[] {
  const needed: [string, unknown][] = [
    ['who receives the alerts', s.recipients.length],
    ['the mail server', s.host],
    ['the username', s.username],
    ['the password', s.password],
  ];
  return needed.filter(([, value]) => !value).map(([label]) => label);
}

/** Same words as on a request's own page. */
export const ALERT_STATUSES: Record<NotificationStatus, { label: string; tone: Tone }> = {
  sent: { label: 'Sent', tone: 'success' },
  pending: { label: 'Waiting', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  skipped: { label: 'Not sent', tone: 'neutral' },
};

const REJECTIONS: Record<string, string> = {
  ABUSIVE_CONTENT: 'Meta found the text offensive or misleading.',
  INCORRECT_CATEGORY: 'Meta put it in another category.',
  INVALID_FORMAT: 'Meta did not accept the format.',
  PROMOTIONAL: 'Meta took it for advertising.',
  SCAM: 'Meta took it for a scam.',
  TAG_CONTENT_MISMATCH: "The language or category doesn't match the text.",
};

/** A template's status at Meta, in plain words. */
export function describeTemplate(status: string, reason: string | null): { label: string; tone: Tone; text: string } {
  const rename = 'Type another template name above, save, and create it again.';
  switch (status) {
    case 'APPROVED':
      return { label: 'Approved', tone: 'success', text: 'Alerts can be sent at any time.' };
    case 'PENDING':
    case 'IN_APPEAL':
      return {
        label: 'Waiting for approval',
        tone: 'warning',
        text: 'Meta usually answers within minutes, sometimes only after 24 hours. There is nothing to do until then.',
      };
    case 'REJECTED':
      return {
        label: 'Rejected',
        tone: 'danger',
        text: `${reason ? (REJECTIONS[reason] ?? `Meta's reason: ${reason}.`) : 'Meta gave no reason.'} ${rename}`,
      };
    case 'PAUSED':
      return { label: 'Paused', tone: 'warning', text: 'Meta paused it for now. WhatsApp Manager shows why and for how long.' };
    case 'DISABLED':
    case 'DELETED':
    case 'PENDING_DELETION':
      return { label: 'Switched off', tone: 'danger', text: `Meta no longer allows this template. ${rename}` };
    default:
      return { label: 'Unknown', tone: 'neutral', text: `Meta's status: ${status}. WhatsApp Manager has the details.` };
  }
}
