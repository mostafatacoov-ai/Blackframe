import type { Metadata } from 'next';
import { missingEmailDetails } from '@/components/admin/settings/alert-text';
import { EmailForm } from '@/components/admin/settings/EmailForm';
import { RecentAlerts } from '@/components/admin/settings/RecentAlerts';
import { ResultForm } from '@/components/admin/settings/ResultForm';
import { SettingsHeader } from '@/components/admin/settings/SettingsHeader';
import { Notice, Panel } from '@/components/admin/ui';
import { requirePermission } from '@/server/auth/session';
import { recentAlerts } from '@/server/dashboard';
import { getEmailSettings, isEmailReady } from '@/server/settings';
import { sendTestEmail } from './actions';

export const metadata: Metadata = { title: 'Email alerts' };

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });

export default async function EmailAlertsPage() {
  await requirePermission('settings');
  const [settings, alerts] = await Promise.all([getEmailSettings(), recentAlerts('email', 10)]);
  const ready = isEmailReady(settings);

  return (
    <>
      <SettingsHeader active="email" isOwner />
      <div className="max-w-3xl space-y-5">
        <Status on={settings.enabled} missing={missingEmailDetails(settings)} recipients={settings.recipients} />
        <EmailForm
          // Picked one by one: this goes to the browser, and the password must not.
          saved={{
            enabled: settings.enabled,
            recipients: settings.recipients,
            host: settings.host,
            port: settings.port,
            security: settings.security,
            username: settings.username,
            from: settings.from,
            hasPassword: settings.password !== '',
          }}
        />
        {settings.enabled && (
          <Panel title="Test email" description="Uses the saved settings and is clearly marked as a test.">
            {ready ? (
              <ResultForm action={sendTestEmail} label="Send a test email" />
            ) : (
              <p className="text-sm text-zinc-300">Fill in the form above and save it first.</p>
            )}
          </Panel>
        )}
        <RecentAlerts alerts={alerts} />
      </div>
    </>
  );
}

function Status({ on, missing, recipients }: { on: boolean; missing: string[]; recipients: string[] }) {
  if (!on) {
    return (
      <Notice tone="warning" title="Email alerts are off">
        Turn them on to get every request from the website in your inbox, with everything the client wrote.
      </Notice>
    );
  }
  if (missing.length) {
    return (
      <Notice tone="warning" title="Email alerts are not working yet">
        Still missing: {listFormat.format(missing)}.
      </Notice>
    );
  }
  return (
    <Notice tone="success" title="Email alerts are on">
      Every request from the website is emailed to <span dir="ltr">{listFormat.format(recipients)}</span>. Send a test after each
      change below.
    </Notice>
  );
}
