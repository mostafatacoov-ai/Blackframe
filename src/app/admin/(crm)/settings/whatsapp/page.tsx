import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { ALERT_STATUSES, missingDetails } from '@/components/admin/settings/alert-text';
import { AlertChecks } from '@/components/admin/settings/AlertChecks';
import { SettingsHeader } from '@/components/admin/settings/SettingsHeader';
import { WhatsAppForm } from '@/components/admin/settings/WhatsAppForm';
import { Badge, EmptyState, Notice, Panel, TableScroll } from '@/components/admin/ui';
import { requestRef } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import { requireOwner } from '@/server/auth/session';
import { recentAlerts, type RecentAlert } from '@/server/dashboard';
import { getWhatsAppSettings, isWhatsAppReady } from '@/server/settings';

export const metadata: Metadata = { title: 'WhatsApp alerts' };

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });

export default async function WhatsAppPage() {
  await requireOwner();
  const [settings, alerts] = await Promise.all([getWhatsAppSettings(), recentAlerts(10)]);
  const ready = isWhatsAppReady(settings);
  const provider = settings.enabled ? settings.provider : 'none';

  return (
    <>
      <SettingsHeader active="whatsapp" isOwner />
      <div className="max-w-3xl space-y-5">
        <Status on={provider !== 'none'} missing={missingDetails(settings)} recipient={settings.recipient} />
        <WhatsAppForm
          // Picked one by one: this goes to the browser, and the credentials must not.
          saved={{
            provider,
            ready,
            recipient: settings.recipient,
            phoneNumberId: settings.phoneNumberId,
            businessAccountId: settings.businessAccountId,
            templateName: settings.templateName,
            templateLanguage: settings.templateLanguage,
            hasToken: settings.token !== '',
            hasCallmebotKey: settings.callmebotKey !== '',
          }}
        />
        {provider !== 'none' && (
          <AlertChecks provider={provider} ready={ready} canUseTemplates={settings.token !== '' && settings.businessAccountId !== ''} />
        )}
        <RecentAlerts alerts={alerts} />
      </div>
    </>
  );
}

function Status({ on, missing, recipient }: { on: boolean; missing: string[]; recipient: string }) {
  if (!on) {
    return (
      <Notice tone="warning" title="WhatsApp alerts are off">
        Turn them on to get a message on your phone for every request from the website.
      </Notice>
    );
  }
  if (missing.length) {
    return (
      <Notice tone="warning" title="Alerts are not working yet">
        Still missing: {listFormat.format(missing)}.
      </Notice>
    );
  }
  return (
    <Notice tone="success" title="WhatsApp alerts are on">
      Every request from the website is sent to <span dir="ltr">+{recipient}</span>. Send a test after each change below.
    </Notice>
  );
}

function RecentAlerts({ alerts }: { alerts: RecentAlert[] }) {
  return (
    <Panel title="Last 10 alerts" flush>
      {alerts.length ? (
        <TableScroll label="Last 10 alerts">
          <table className="crm-table">
            <thead>
              <tr>
                <th scope="col">Request</th>
                <th scope="col">Status</th>
                <th scope="col" className="hidden sm:table-cell">
                  When
                </th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => {
                const status = ALERT_STATUSES[alert.status];
                const when = alert.sent_at ?? alert.created_at;
                return (
                  <tr key={alert.id}>
                    <td className="min-w-[12rem]">
                      <Link href={`/admin/requests/${alert.request_id}`} className="font-medium text-white underline-offset-4 hover:underline">
                        {requestRef(alert.request_id)} <bdi>{alert.name}</bdi>
                      </Link>
                      {alert.last_error && (
                        <span dir="auto" className="mt-0.5 block break-words text-[13px] text-zinc-400">
                          {alert.last_error}
                        </span>
                      )}
                      <span className="block text-[13px] text-zinc-400 sm:hidden">{formatRelative(when)}</span>
                    </td>
                    <td>
                      <Badge tone={status.tone} dot>
                        {status.label}
                      </Badge>
                    </td>
                    <td className="hidden whitespace-nowrap sm:table-cell">
                      <time dateTime={when.toISOString()} title={formatDateTime(when)}>
                        {formatRelative(when)}
                      </time>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>
      ) : (
        <EmptyState title="No alerts yet">Each request from the website adds one here, with the reason if it could not be sent.</EmptyState>
      )}
    </Panel>
  );
}
