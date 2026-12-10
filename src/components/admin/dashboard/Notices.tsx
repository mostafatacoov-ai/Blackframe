import Link from '@/components/admin/Link';
import { requestHref } from '@/lib/crm/areas';
import { requestRef } from '@/lib/crm/constants';
import type { Dashboard } from '@/server/dashboard';
import { Notice, Panel } from '../ui';

const ALERT_SETTINGS = '/admin/settings/whatsapp';
const SHOWN = 5;

const STEPS = {
  whatsapp: {
    title: 'Connect WhatsApp',
    text: 'You get a message on your phone as soon as someone sends a request from the website.',
    href: ALERT_SETTINGS,
    action: 'Set up alerts',
  },
  business: {
    title: 'Fill in your business details',
    text: 'Your address, tax number and payment details appear on every invoice.',
    href: '/admin/settings/business',
    action: 'Add details',
  },
  client: {
    title: 'Add a client',
    text: 'Projects and invoices belong to a client. You can also turn a won request into one.',
    href: '/admin/clients/new',
    action: 'Add a client',
  },
};

/** First steps for a new CRM, then anything wrong with the WhatsApp alerts. */
export function Notices({ data, isOwner }: { data: Dashboard; isOwner: boolean }) {
  const setup = isOwner
    ? [...(data.done.business ? [] : [STEPS.business]), ...(data.done.clients ? [] : [STEPS.client])]
    : [];
  // While there are other steps, connecting WhatsApp is the first of them. On its own it becomes a notice.
  const steps = setup.length && !data.alertsReady ? [STEPS.whatsapp, ...setup] : setup;
  const alertsOff = !data.alertsReady && !setup.length;
  if (!steps.length && !alertsOff && !data.failedAlerts.length) return null;

  return (
    <div className="mb-5 space-y-3">
      {steps.length > 0 && (
        <Panel title="Set up your CRM" flush>
          <ol className="divide-y divide-white/[0.05]">
            {steps.map((step, i) => (
              <li key={step.href} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-5">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="text-sm font-medium text-white">{step.title}</p>
                  <p className="mt-0.5 text-[13px] text-zinc-400">{step.text}</p>
                </div>
                <Link href={step.href} className={i === 0 ? 'crm-btn-primary' : 'crm-btn-secondary'}>
                  {step.action}
                </Link>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      {alertsOff && (
        <Notice
          tone="warning"
          title="WhatsApp alerts are off"
          action={
            isOwner && (
              <Link href={ALERT_SETTINGS} className="crm-btn-secondary">
                Set up alerts
              </Link>
            )
          }
        >
          New requests only show up here.{!isOwner && ' An owner can turn alerts on in Settings.'}
        </Notice>
      )}

      {data.failedAlerts.length > 0 && <FailedAlerts alerts={data.failedAlerts} isOwner={isOwner} />}
    </div>
  );
}

function FailedAlerts({ alerts, isOwner }: { alerts: Dashboard['failedAlerts']; isOwner: boolean }) {
  const more = alerts.length - SHOWN;
  return (
    <Notice
      tone="danger"
      title={`${alerts.length} WhatsApp ${alerts.length === 1 ? 'alert' : 'alerts'} from the last 7 days could not be sent`}
      action={
        isOwner && (
          <Link href={ALERT_SETTINGS} className="crm-btn-secondary">
            See why
          </Link>
        )
      }
    >
      <p>Check that these requests were answered:</p>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {alerts.slice(0, SHOWN).map((alert) => (
          <li key={alert.request_id}>
            <Link href={requestHref({ id: alert.request_id, type: alert.type })} className="underline underline-offset-4 hover:text-white">
              {requestRef(alert.request_id)} <bdi>{alert.name}</bdi>
            </Link>
          </li>
        ))}
        {more > 0 && <li>and {more} more</li>}
      </ul>
    </Notice>
  );
}
