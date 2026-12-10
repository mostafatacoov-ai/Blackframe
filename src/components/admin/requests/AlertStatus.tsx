import Link from '@/components/admin/Link';
import type { ReactNode } from 'react';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import type { AlertChannel, NotificationRow } from '@/server/notifications';
import { resendAlert } from '@/app/admin/(crm)/requests/actions';
import { ActionButton } from '../form';
import { Badge, Panel } from '../ui';

const CHANNELS: Record<AlertChannel, { title: string; settings: string }> = {
  whatsapp: { title: 'WhatsApp', settings: '/admin/settings/whatsapp' },
  email: { title: 'Email', settings: '/admin/settings/email' },
};

export interface ChannelAlert {
  channel: AlertChannel;
  /** The latest alert on this channel. */
  alert: NotificationRow | null;
  /** The channel is set up and switched on. */
  ready: boolean;
}

/** Whether the alerts about a request reached the studio, one channel after the other. */
export function AlertStatus({ requestId, channels, isOwner }: { requestId: number; channels: ChannelAlert[]; isOwner: boolean }) {
  return (
    <Panel title="Alerts" flush>
      <div className="divide-y divide-white/[0.05]">
        {channels.map(({ channel, alert, ready }) => {
          const { badge, text } = describe(alert);
          return (
            <section key={channel} className="px-4 py-4 sm:px-5" aria-label={`${CHANNELS[channel].title} alert`}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium text-white">{CHANNELS[channel].title}</h3>
                {badge}
              </div>
              {(ready || alert?.status !== 'skipped') && <div className="mb-3 space-y-2 text-sm text-zinc-300">{text}</div>}
              {ready ? (
                <ActionButton action={resendAlert} fields={{ id: requestId, channel }}>
                  {alert?.status === 'pending' ? 'Try now' : alert ? 'Send again' : 'Send'}
                </ActionButton>
              ) : (
                <p className="text-sm text-zinc-300">
                  Not set up.{' '}
                  {isOwner ? (
                    <Link href={CHANNELS[channel].settings} className="crm-link">
                      Set it up in Settings
                    </Link>
                  ) : (
                    'An owner can do that in Settings.'
                  )}
                </p>
              )}
            </section>
          );
        })}
      </div>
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
