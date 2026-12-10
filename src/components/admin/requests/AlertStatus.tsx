import Link from '@/components/admin/Link';
import type { ReactNode } from 'react';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import type { NotificationRow } from '@/server/notifications';
import { resendAlert } from '@/app/admin/(crm)/requests/actions';
import { ActionButton } from '../form';
import { Badge, Panel } from '../ui';

/** Whether the WhatsApp alert about a request reached the studio. */
export function AlertStatus({
  requestId,
  alert,
  ready,
  isOwner,
}: {
  requestId: number;
  alert: NotificationRow | null;
  /** WhatsApp alerts are set up and switched on. */
  ready: boolean;
  isOwner: boolean;
}) {
  const { badge, text } = describe(alert);
  return (
    <Panel title="WhatsApp alert" actions={badge}>
      {(ready || alert?.status !== 'skipped') && <div className="mb-3 space-y-2 text-sm text-zinc-300">{text}</div>}
      {ready ? (
        <ActionButton action={resendAlert} fields={{ id: requestId }}>
          {alert?.status === 'pending' ? 'Try now' : alert ? 'Send alert again' : 'Send alert'}
        </ActionButton>
      ) : (
        <p className="text-sm text-zinc-300">
          Alerts are not set up.{' '}
          {isOwner ? (
            <Link href="/admin/settings/whatsapp" className="crm-link">
              Set them up in Settings
            </Link>
          ) : (
            'An owner can do that in Settings.'
          )}
        </p>
      )}
    </Panel>
  );
}

function describe(alert: NotificationRow | null): { badge?: ReactNode; text: ReactNode } {
  if (!alert) return { text: <p>None was sent. Requests added by hand don&apos;t trigger one.</p> };
  const reason = alert.last_error && (
    <p dir="auto" className="break-words text-start text-zinc-400">
      {alert.last_error}
    </p>
  );
  switch (alert.status) {
    case 'sent':
      return {
        badge: <Badge tone="success">Sent</Badge>,
        text: (
          <p>
            Sent{' '}
            {alert.sent_at && (
              <time dateTime={alert.sent_at.toISOString()} title={formatDateTime(alert.sent_at)}>
                {formatRelative(alert.sent_at)}
              </time>
            )}
          </p>
        ),
      };
    case 'pending':
      return {
        badge: <Badge tone="warning">Waiting</Badge>,
        text:
          alert.attempts === 0 ? (
            <p>Waiting to be sent.</p>
          ) : (
            <>
              <p>
                Not sent yet after {alert.attempts} {alert.attempts === 1 ? 'try' : 'tries'}.{' '}
                {alert.next_attempt_at.getTime() > Date.now()
                  ? `Next try ${formatRelative(alert.next_attempt_at)}.`
                  : 'Another try is due now.'}
              </p>
              {reason}
            </>
          ),
      };
    case 'failed':
      return {
        badge: <Badge tone="danger">Failed</Badge>,
        text: (
          <>
            <p>It could not be sent.</p>
            {reason}
          </>
        ),
      };
    default:
      return { badge: <Badge>Not sent</Badge>, text: reason ?? <p>It was not sent.</p> };
  }
}
