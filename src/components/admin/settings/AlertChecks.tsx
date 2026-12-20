import { Suspense, type ReactNode } from 'react';
import { createAlertTemplate, detectTelegramChat, registerSender, sendTestAlert } from '@/app/admin/(crm)/settings/whatsapp/actions';
import { getWhatsAppSettings } from '@/server/settings';
import { getTemplateStatus } from '@/server/whatsapp/providers';
import { Field, Input } from '../form';
import { Badge, Panel } from '../ui';
import { describeTemplate } from './alert-text';
import { RefreshButton, ResultForm } from './ResultForm';

/**
 * Everything that talks to Meta or CallMeBot, using the saved settings. These are read where they are
 * needed instead of being passed along: in development, React shows the props of components to the browser.
 */
export function AlertChecks({
  provider,
  ready,
  canUseTemplates,
  hasTelegramToken = false,
}: {
  provider: 'telegram' | 'meta' | 'greenapi' | 'callmebot';
  /** Alerts can be sent. */
  ready: boolean;
  /** The business account ID and the token are there. */
  canUseTemplates: boolean;
  hasTelegramToken?: boolean;
}) {
  return (
    <Panel title="Finish and test" description="These use the saved settings." flush>
      <div className="divide-y divide-white/[0.05]">
        {provider === 'telegram' && hasTelegramToken && !ready && (
          <Check
            title="Detect Telegram chat ID"
            text='Open your new bot in Telegram, tap Start (or send "hi"), then click the button below to link your phone automatically.'
          >
            <ResultForm action={detectTelegramChat} label="Detect chat ID automatically" />
          </Check>
        )}
        {provider === 'meta' && (
          <Check
            title="Message template"
            text="WhatsApp only delivers an alert at any time of day if Meta has approved its wording. The CRM sends the wording for you."
          >
            {canUseTemplates ? (
              // The key shows "Checking" again on every load, so that saving never waits for Meta.
              <Suspense key={Date.now()} fallback={<p className="text-sm text-zinc-400">Checking with Meta…</p>}>
                <Template />
              </Suspense>
            ) : (
              <p className="text-sm text-zinc-300">Save the WhatsApp Business account ID and the access token first.</p>
            )}
          </Check>
        )}

        <Check
          title="Test alert"
          text={
            provider === 'meta'
              ? 'If it was accepted but nothing arrives, check that the template is approved, or send a message from your phone to the sender number and try again.'
              : 'Sends a message that is clearly marked as a test.'
          }
        >
          {ready ? (
            <ResultForm action={sendTestAlert} label="Send a test alert" />
          ) : (
            <p className="text-sm text-zinc-300">Fill in the form above and save it first.</p>
          )}
        </Check>

        {provider === 'meta' && ready && (
          <details className="px-4 py-4 sm:px-5">
            <summary className="cursor-pointer text-sm font-medium text-white">Register your own sender number</summary>
            <p className="mb-4 mt-1 max-w-xl text-[13px] text-zinc-400">
              Only needed once, and only when alerts come from a number of your own. Meta&apos;s test number doesn&apos;t need it. Choose a
              PIN and write it down. If the number already has a two-step verification PIN, use that one.
            </p>
            <ResultForm action={registerSender} label="Register the sender number">
              <Field name="pin" label="6-digit PIN" required className="mb-3">
                <Input name="pin" inputMode="numeric" dir="ltr" maxLength={6} className="w-32 tabular-nums" />
              </Field>
            </ResultForm>
          </details>
        )}
      </div>
    </Panel>
  );
}

function Check({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="px-4 py-4 sm:px-5">
      <h3 className="text-sm font-medium text-white">{title}</h3>
      <p className="mb-3 mt-1 max-w-xl text-[13px] text-zinc-400">{text}</p>
      {children}
    </section>
  );
}

async function Template() {
  const template = await getTemplateStatus(await getWhatsAppSettings());

  if (template.state === 'missing') {
    return (
      <>
        <p className="mb-3 text-sm text-zinc-300">Not created yet.</p>
        <ResultForm action={createAlertTemplate} label="Create the message template" />
      </>
    );
  }
  if (template.state === 'error') {
    return (
      <>
        <p dir="auto" className="mb-3 break-words text-start text-sm text-rose-300">
          The status could not be read. {template.error}
        </p>
        <RefreshButton>Check again</RefreshButton>
      </>
    );
  }
  const { label, tone, text } = describeTemplate(template.status, template.reason);
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-zinc-300">
        <Badge tone={tone} dot>
          {label}
        </Badge>
        <span className="min-w-0">{text}</span>
      </p>
      {template.status !== 'APPROVED' && (
        <div className="mt-3">
          <RefreshButton>Check again</RefreshButton>
        </div>
      )}
    </>
  );
}
