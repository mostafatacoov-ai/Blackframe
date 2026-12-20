import type { Metadata } from 'next';
import { missingDetails } from '@/components/admin/settings/alert-text';
import { AlertChecks } from '@/components/admin/settings/AlertChecks';
import { RecentAlerts } from '@/components/admin/settings/RecentAlerts';
import { SettingsHeader } from '@/components/admin/settings/SettingsHeader';
import { WhatsAppForm } from '@/components/admin/settings/WhatsAppForm';
import { Notice } from '@/components/admin/ui';
import { requirePermission } from '@/server/auth/session';
import { recentAlerts } from '@/server/dashboard';
import { getWhatsAppSettings, isWhatsAppReady } from '@/server/settings';

export const metadata: Metadata = { title: 'WhatsApp alerts' };

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });

export default async function WhatsAppPage() {
  await requirePermission('settings');
  const [settings, alerts] = await Promise.all([getWhatsAppSettings(), recentAlerts('whatsapp', 10)]);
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
            greenApiUrl: settings.greenApiUrl,
            greenInstanceId: settings.greenInstanceId,
            hasGreenApiToken: settings.greenApiToken !== '',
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
