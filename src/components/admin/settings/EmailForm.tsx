'use client';

import { useState, type ReactNode } from 'react';
import { saveEmail } from '@/app/admin/(crm)/settings/email/actions';
import { cn } from '@/lib/cn';
import { ActionForm, Field, Input, Select, SubmitButton, Textarea } from '../form';
import { Panel } from '../ui';
import { SecretField } from './SecretField';

type Security = 'ssl' | 'starttls';

/** What the browser may know about the saved settings: whether there is a password, never what it is. */
export interface SavedEmailSettings {
  enabled: boolean;
  recipients: string[];
  host: string;
  port: number;
  security: Security;
  username: string;
  from: string;
  hasPassword: boolean;
}

const external = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noreferrer noopener" className="crm-link">
    {label}
  </a>
);

interface Preset {
  value: string;
  label: string;
  host: string;
  port: number;
  security: Security;
  steps: ReactNode;
}

const PRESETS: Preset[] = [
  {
    value: 'gmail',
    label: 'Gmail (free)',
    host: 'smtp.gmail.com',
    port: 465,
    security: 'ssl',
    steps: (
      <>
        Turn on 2-Step Verification for the Google account, then create an app password under{' '}
        {external('https://myaccount.google.com/apppasswords', 'App passwords')}. The username is the Gmail address, and the
        alerts come from it. Use an account other than the Gmail that receives the alerts: Gmail often doesn&apos;t notify you
        about mail from yourself.
      </>
    ),
  },
  {
    value: 'brevo',
    label: 'Brevo (free, 300 emails a day)',
    host: 'smtp-relay.brevo.com',
    port: 587,
    security: 'starttls',
    steps: (
      <>
        Alerts can come from an address at your own domain. In Brevo, authenticate the domain (or confirm the sender address), then
        copy the SMTP login and create an SMTP key under {external('https://app.brevo.com/settings/keys/smtp', 'SMTP & API')}. The
        login is the username, the key is the password, and the sender address goes in &quot;Send from&quot; below. Leave
        Brevo&apos;s option to block unknown IP addresses off.
      </>
    ),
  },
  {
    value: 'zoho',
    label: 'Zoho Mail (paid plans)',
    host: 'smtppro.zoho.com',
    port: 465,
    security: 'ssl',
    steps: (
      <>
        Zoho&apos;s free plan can&apos;t send from other apps; Mail Lite and up can. The username is the full address, such as
        info@blackframe.group, and Zoho only sends from it or its aliases. With two-step sign-in, create an app password under{' '}
        {external('https://accounts.zoho.com/home#security/app_password', 'App passwords')}. Zoho Mail shows the exact server under
        Settings, Mail Accounts, &quot;Server Configuration Details&quot;.
      </>
    ),
  },
  {
    value: 'hostinger',
    label: 'Hostinger Mail',
    host: 'smtp.hostinger.com',
    port: 465,
    security: 'ssl',
    steps: <>For a mailbox at Hostinger. The username is the full address, and the password is the mailbox password.</>,
  },
];

const OTHER = { value: 'other', label: 'Another service' };

const SECURITY = [
  { value: 'ssl', label: 'SSL (usually port 465)' },
  { value: 'starttls', label: 'STARTTLS (usually port 587)' },
];

export function EmailForm({ saved }: { saved: SavedEmailSettings }) {
  const [enabled, setEnabled] = useState(saved.enabled);
  // Starts with the first service, until something is saved.
  const initial = saved.host ? PRESETS.find((p) => p.host === saved.host) : PRESETS[0];
  const [preset, setPreset] = useState(initial?.value ?? OTHER.value);
  const [host, setHost] = useState(saved.host || (initial?.host ?? ''));
  const [port, setPort] = useState(String(saved.host ? saved.port : (initial?.port ?? 465)));
  const [security, setSecurity] = useState<Security>(saved.host ? saved.security : (initial?.security ?? 'ssl'));
  // A new key empties the password field once it is stored.
  const [saves, setSaves] = useState(0);

  const choose = (value: string) => {
    setPreset(value);
    const match = PRESETS.find((p) => p.value === value);
    if (match) {
      setHost(match.host);
      setPort(String(match.port));
      setSecurity(match.security);
    }
  };
  const steps = PRESETS.find((p) => p.value === preset)?.steps ?? 'Your email provider has these details, usually on a page about SMTP or "other email apps".';

  return (
    <Panel title="How alerts are emailed">
      <ActionForm action={saveEmail} label="Email alerts" onSuccess={() => setSaves((n) => n + 1)}>
        <fieldset>
          <legend className="sr-only">Email alerts</legend>
          <div className="space-y-2">
            {[
              { value: true, label: 'Email every request', text: 'Each alert has everything the client wrote. Replying to it answers the client.' },
              { value: false, label: 'Off', text: 'No emails. New requests still show up in the CRM.' },
            ].map((option) => (
              <label
                key={String(option.value)}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors',
                  enabled === option.value ? 'border-amber-500/60 bg-amber-500/[0.06]' : 'border-white/10 hover:border-white/25'
                )}
              >
                <input
                  type="radio"
                  name="enabled"
                  value={option.value ? 'on' : 'off'}
                  checked={enabled === option.value}
                  onChange={() => setEnabled(option.value)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-amber-500"
                />
                <span>
                  <span className="block text-sm font-medium text-white">{option.label}</span>
                  <span className="mt-0.5 block text-[13px] text-zinc-400">{option.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Hidden rather than removed, so that switching off and on again doesn't lose what was typed. */}
        <div hidden={!enabled} className="mt-5 space-y-4">
          <Field name="recipients" label="Send to" required hint="One address per line, up to 5.">
            <Textarea
              name="recipients"
              dir="ltr"
              rows={3}
              defaultValue={saved.recipients.join('\n')}
              maxLength={1000}
              autoCapitalize="none"
              spellCheck={false}
              className="sm:w-2/3"
            />
          </Field>

          <div className="border-t border-white/[0.06] pt-4">
            <Field name="preset" label="Mail service" hint="Fills in the server below.">
              <Select
                name="preset"
                options={[...PRESETS.map(({ value, label }) => ({ value, label })), OTHER]}
                value={preset}
                onChange={(e) => choose(e.target.value)}
                className="sm:w-1/2"
              />
            </Field>
            <p className="mt-2 max-w-xl text-[13px] text-zinc-400">{steps}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)]">
            <Field name="host" label="Server">
              <Input
                name="host"
                dir="ltr"
                value={host}
                onChange={(e) => {
                  setHost(e.target.value);
                  setPreset(PRESETS.find((p) => p.host === e.target.value.trim().toLowerCase())?.value ?? OTHER.value);
                }}
                maxLength={253}
                autoCapitalize="none"
                spellCheck={false}
              />
            </Field>
            <Field name="port" label="Port">
              <Input
                name="port"
                inputMode="numeric"
                dir="ltr"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                maxLength={5}
                className="tabular-nums"
              />
            </Field>
            <Field name="security" label="Security">
              <Select name="security" options={SECURITY} value={security} onChange={(e) => setSecurity(e.target.value as Security)} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="username" label="Username" hint="Usually the full email address.">
              <Input
                name="username"
                dir="ltr"
                defaultValue={saved.username}
                maxLength={190}
                autoCapitalize="none"
                spellCheck={false}
                autoComplete="off"
              />
            </Field>
            <div>
              <SecretField
                key={saves}
                name="password"
                label="Password"
                saved={saved.hasPassword}
                hint="An app password where the service has them. It is stored encrypted and never shown again."
                removeLabel="Remove the saved password"
              />
            </div>
          </div>

          <Field name="from" label="Send from" hint="Leave empty to send from the username's address.">
            <Input
              name="from"
              // Not type="email": a hidden field the browser finds wrong would silently block saving "Off".
              inputMode="email"
              dir="ltr"
              defaultValue={saved.from}
              maxLength={190}
              autoCapitalize="none"
              spellCheck={false}
              className="sm:w-1/2"
            />
          </Field>
        </div>

        <div className="mt-6 flex justify-end">
          <SubmitButton>Save</SubmitButton>
        </div>
      </ActionForm>
    </Panel>
  );
}
