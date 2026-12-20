'use client';

import { useState } from 'react';
import { saveWhatsApp } from '@/app/admin/(crm)/settings/whatsapp/actions';
import { cn } from '@/lib/cn';
import { ActionForm, Field, Input, Select, SubmitButton } from '../form';
import { Panel } from '../ui';
import { MetaSteps } from './MetaSteps';
import { SecretField } from './SecretField';

type Provider = 'greenapi' | 'meta' | 'callmebot' | 'none';

/** What the browser may know about the saved settings: whether there are credentials, never what they are. */
export interface SavedAlertSettings {
  provider: Provider;
  ready: boolean;
  recipient: string;
  phoneNumberId: string;
  businessAccountId: string;
  templateName: string;
  templateLanguage: string;
  hasToken: boolean;
  hasCallmebotKey: boolean;
  greenApiUrl: string;
  greenInstanceId: string;
  hasGreenApiToken: boolean;
}

const PROVIDERS: { value: Provider; label: string; text: string }[] = [
  {
    value: 'greenapi',
    label: 'Green API (free QR-code WhatsApp — easiest)',
    text: 'Connect your WhatsApp by scanning a QR code at console.green-api.com. No Meta review needed, sends full client details.',
  },
  {
    value: 'meta',
    label: 'Meta WhatsApp Cloud API (official)',
    text: "WhatsApp's official Cloud API. Alerts include the client's details.",
  },
  {
    value: 'callmebot',
    label: 'CallMeBot',
    text: 'Free, for personal use only, and often closed to new sign-ups. Alerts have the request number and a link, but no client details.',
  },
  { value: 'none', label: 'Off', text: 'New requests only show up in the CRM.' },
];

// The text of the template that the CRM creates is in English.
const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'en_US', label: 'English (US)' },
  { value: 'en_GB', label: 'English (UK)' },
];

export function WhatsAppForm({ saved }: { saved: SavedAlertSettings }) {
  const [provider, setProvider] = useState(saved.provider);
  // A new key empties the credential fields once they are stored.
  const [saves, setSaves] = useState(0);
  const languages = LANGUAGES.some((l) => l.value === saved.templateLanguage)
    ? LANGUAGES
    : [...LANGUAGES, { value: saved.templateLanguage, label: saved.templateLanguage }];

  return (
    <Panel title="How alerts are sent">
      <ActionForm action={saveWhatsApp} label="WhatsApp alerts" onSuccess={() => setSaves((n) => n + 1)}>
        <fieldset>
          <legend className="sr-only">Service</legend>
          <div className="space-y-2">
            {PROVIDERS.map((option) => (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors',
                  provider === option.value ? 'border-amber-500/60 bg-amber-500/[0.06]' : 'border-white/10 hover:border-white/25'
                )}
              >
                <input
                  type="radio"
                  name="provider"
                  value={option.value}
                  checked={provider === option.value}
                  onChange={() => setProvider(option.value)}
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

        {/* Hidden rather than removed, so that looking at another choice doesn't lose what was typed. */}
        <div hidden={provider !== 'greenapi'} className="mt-5">
          <details open={!saved.ready} className="rounded-lg border border-white/10 bg-white/[0.02]">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-white">How to connect Green API (2 minutes)</summary>
            <ol className="list-decimal space-y-2 border-t border-white/10 px-4 py-4 ps-9 text-sm leading-relaxed text-zinc-300 marker:text-zinc-400">
              <li>
                Create a free account at{' '}
                <a href="https://console.green-api.com" target="_blank" rel="noreferrer noopener" className="crm-link">
                  console.green-api.com
                </a>{' '}
                and click <strong className="font-medium text-white">Create an instance → Developer (free)</strong>.
              </li>
              <li>
                Open the new instance and scan the QR code from WhatsApp (<strong className="font-medium text-white">Linked devices</strong>) until status shows <strong className="font-medium text-white">Authorized</strong>.
              </li>
              <li>
                Copy <strong className="font-medium text-white">apiUrl</strong>, <strong className="font-medium text-white">idInstance</strong>, and <strong className="font-medium text-white">apiTokenInstance</strong> into the fields below and click Save.
              </li>
            </ol>
          </details>
        </div>

        <div hidden={provider !== 'meta'} className="mt-5">
          <MetaSteps open={!saved.ready} />
        </div>
        <div hidden={provider !== 'callmebot'} className="mt-5 text-sm text-zinc-300">
          To get an API key, follow the steps on{' '}
          <a
            href="https://www.callmebot.com/blog/free-api-whatsapp-messages/"
            target="_blank"
            rel="noreferrer noopener"
            className="crm-link"
          >
            CallMeBot&apos;s page
          </a>{' '}
          with the phone that should receive the alerts. The key arrives on WhatsApp.
        </div>

        <div hidden={provider === 'none'} className="mt-5">
          <Field
            name="recipient"
            label="Number that receives the alerts"
            required
            hint={provider === 'meta' ? 'With country code. Not the number the alerts are sent from.' : 'With country code.'}
          >
            <Input
              name="recipient"
              type="tel"
              dir="ltr"
              defaultValue={saved.recipient && `+${saved.recipient}`}
              maxLength={40}
              className="sm:w-1/2"
            />
          </Field>
        </div>

        <div hidden={provider !== 'greenapi'} className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="greenApiUrl" label="API URL" hint="Shown on your instance page (e.g. https://7103.api.greenapi.com).">
              <Input
                name="greenApiUrl"
                dir="ltr"
                defaultValue={saved.greenApiUrl || 'https://api.green-api.com'}
                maxLength={120}
                autoCapitalize="none"
                spellCheck={false}
              />
            </Field>
            <Field name="greenInstanceId" label="Instance ID (idInstance)" hint="Numeric ID from console.green-api.com.">
              <Input
                name="greenInstanceId"
                inputMode="numeric"
                dir="ltr"
                defaultValue={saved.greenInstanceId}
                maxLength={20}
                className="tabular-nums"
              />
            </Field>
            <div className="sm:col-span-2">
              <SecretField
                key={saves}
                name="greenApiToken"
                label="API token (apiTokenInstance)"
                saved={saved.hasGreenApiToken}
                hint="Stored encrypted and never shown again."
                removeLabel="Remove the saved token"
              />
            </div>
          </div>
        </div>

        <div hidden={provider !== 'meta'} className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="phoneNumberId" label="Phone number ID" hint="Not the phone number itself.">
              <Input name="phoneNumberId" inputMode="numeric" dir="ltr" defaultValue={saved.phoneNumberId} maxLength={40} />
            </Field>
            <Field name="businessAccountId" label="WhatsApp Business account ID" hint="Needed for the message template.">
              <Input name="businessAccountId" inputMode="numeric" dir="ltr" defaultValue={saved.businessAccountId} maxLength={40} />
            </Field>
            <div className="sm:col-span-2">
              <SecretField
                key={saves}
                name="token"
                label="Access token"
                saved={saved.hasToken}
                hint="The permanent one from step 3. It is stored encrypted and never shown again."
                removeLabel="Remove the saved token"
              />
            </div>
            <Field name="templateName" label="Template name" hint="Leave this as it is, unless Meta rejects the template.">
              <Input name="templateName" dir="ltr" defaultValue={saved.templateName} maxLength={60} autoCapitalize="none" spellCheck={false} />
            </Field>
            <Field name="templateLanguage" label="Template language" hint="Has to match the template at Meta.">
              <Select name="templateLanguage" options={languages} defaultValue={saved.templateLanguage} />
            </Field>
          </div>
        </div>

        <div hidden={provider !== 'callmebot'} className="mt-4">
          <SecretField
            key={saves}
            name="callmebotKey"
            label="API key"
            saved={saved.hasCallmebotKey}
            hint="It is stored encrypted and never shown again."
            removeLabel="Remove the saved key"
          />
        </div>

        <div className="mt-6 flex justify-end">
          <SubmitButton>Save</SubmitButton>
        </div>
      </ActionForm>
    </Panel>
  );
}
