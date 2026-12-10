import type { Metadata } from 'next';
import { ActionForm, Field, Input, SubmitButton } from '@/components/admin/form';
import { OneTimeButton } from '@/components/admin/requests/controls';
import { describeDevice } from '@/components/admin/settings/device';
import { SettingsHeader } from '@/components/admin/settings/SettingsHeader';
import { Badge, Panel } from '@/components/admin/ui';
import { formatDate, formatDateTime, formatRelative, today } from '@/lib/crm/dates';
import { hasPermission } from '@/lib/crm/permissions';
import { MIN_PASSWORD_LENGTH } from '@/server/auth/password';
import { requireUser } from '@/server/auth/session';
import { listDevices, type Device } from '@/server/users';
import { changePassword, signOutDevice, signOutOtherDevices, updateProfile } from './actions';

export const metadata: Metadata = { title: 'My account' };

export default async function AccountPage() {
  const user = await requireUser();
  const devices = await listDevices(user.id);

  return (
    <>
      <SettingsHeader active="account" isOwner={hasPermission(user, 'settings')} />
      <div className="max-w-3xl space-y-5">
        <Panel title="Profile">
          <ActionForm action={updateProfile} label="Profile">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="name" label="Name" required>
                <Input name="name" defaultValue={user.name} autoComplete="name" maxLength={120} />
              </Field>
              <Field name="email" label="Email" required hint="You sign in with this address.">
                <Input name="email" type="email" dir="ltr" defaultValue={user.email} autoComplete="email" maxLength={190} />
              </Field>
            </div>
            <div className="mt-5 flex justify-end">
              <SubmitButton>Save</SubmitButton>
            </div>
          </ActionForm>
        </Panel>

        <Panel title="Password" description="Changing it signs you out on your other devices.">
          <ActionForm action={changePassword} resetOnSuccess label="Change password">
            {/* Tells password managers which account this is. */}
            <input type="text" name="username" defaultValue={user.email} autoComplete="username" readOnly hidden />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="current" label="Current password" required className="sm:col-span-2 sm:w-1/2 sm:pe-2">
                <Input name="current" type="password" autoComplete="current-password" />
              </Field>
              <Field name="password" label="New password" required hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}>
                <Input name="password" type="password" autoComplete="new-password" />
              </Field>
              <Field name="confirm" label="Repeat the new password" required>
                <Input name="confirm" type="password" autoComplete="new-password" />
              </Field>
            </div>
            <div className="mt-5 flex justify-end">
              <SubmitButton variant="secondary">Change password</SubmitButton>
            </div>
          </ActionForm>
        </Panel>

        <Panel
          title="Signed-in devices"
          flush
          actions={
            devices.some((d) => !d.current) && (
              <OneTimeButton action={signOutOtherDevices} fields={{}} className="crm-btn-secondary">
                Sign out everywhere else
              </OneTimeButton>
            )
          }
        >
          <ul className="divide-y divide-white/[0.05]">
            {devices.map((device) => (
              <DeviceRow key={device.id} device={device} />
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}

function DeviceRow({ device }: { device: Device }) {
  const name = describeDevice(device.user_agent);
  return (
    <li className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-white">
          {name}
          {device.current && <Badge tone="success">This device</Badge>}
        </p>
        <p className="mt-0.5 text-[13px] text-zinc-400">
          {!device.current && (
            <>
              Last seen{' '}
              <time dateTime={device.last_seen_at.toISOString()} title={formatDateTime(device.last_seen_at)}>
                {formatRelative(device.last_seen_at)}
              </time>
              {' · '}
            </>
          )}
          Signed in on {formatDate(today(device.created_at))}
        </p>
      </div>
      {!device.current && (
        <OneTimeButton action={signOutDevice} fields={{ device: device.id }} className="crm-btn-ghost">
          Sign out
          <span className="sr-only"> of {name}</span>
        </OneTimeButton>
      )}
    </li>
  );
}
