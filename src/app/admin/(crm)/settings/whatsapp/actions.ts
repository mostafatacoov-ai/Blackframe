'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { describeTemplate, missingDetails, TOKEN } from '@/components/admin/settings/alert-text';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { normaliseDigits } from '@/lib/crm/money';
import { internationalDigits } from '@/lib/crm/phone';
import { runAction } from '@/server/action';
import { hit } from '@/server/auth/rate-limit';
import { requirePermission } from '@/server/auth/session';
import { readForm } from '@/server/form';
import { drainNotifications, requeueFailedAlerts } from '@/server/notifications';
import { getWhatsAppSettings, isWhatsAppReady, saveWhatsAppSettings, type WhatsAppSettings } from '@/server/settings';
import { buildAlert, type AlertMessage } from '@/server/whatsapp/message';
import { createTemplate, detectTelegramChatId, getTemplateStatus, registerNumber, sendAlert } from '@/server/whatsapp/providers';

// Nothing here may put a credential into a message, a log line or the page.

type Form = ReturnType<typeof readForm>;

const refresh = () => revalidatePath('/admin', 'layout');

const TOO_MANY = 'That was a lot of attempts. Wait a while and try again.';

/** Alerts that failed lately are tried again, now that the settings may work. */
async function sendMissedAlerts() {
  await requeueFailedAlerts('whatsapp');
  after(() => drainNotifications());
}

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/* ---------------------------------------------------------------- Saving */

/** Meta's ids: digits only. May be left empty, so that people can save halfway through. */
function readMetaId(f: Form, name: string): string {
  const id = normaliseDigits(f.raw(name)).replace(/\s/g, '');
  if (id && !/^\d{5,30}$/.test(id)) f.fail(name, 'This should be a long number. Copy it from the API Setup page.');
  return id;
}

/** An empty field keeps what is stored, unless the box to remove it is ticked. */
function readSecret(f: Form, name: string, stored: string, check: (value: string) => string | null): string {
  // Copying from a web page can add line breaks.
  const value = f.raw(name).replace(/\s/g, '');
  if (!value) return f.checkbox(`${name}Remove`) ? '' : stored;
  const problem = check(value);
  if (problem) f.fail(name, problem);
  return value;
}

export async function saveWhatsApp(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const f = readForm(formData);
    const provider = f.raw('provider');
    if (provider !== 'none' && provider !== 'telegram' && provider !== 'greenapi' && provider !== 'meta' && provider !== 'callmebot') {
      return failure('Choose how alerts are sent.');
    }

    const stored = await getWhatsAppSettings();
    // Details of the other service, or of both when alerts are off, stay for next time.
    const next: WhatsAppSettings = { ...stored, provider, enabled: true };

    if (provider !== 'none' && provider !== 'telegram') {
      const recipient = internationalDigits(f.raw('recipient'));
      if (recipient) next.recipient = recipient;
      else f.fail('recipient', 'Enter the number with its country code, for example +20 100 123 4567.');
    }

    if (provider === 'telegram') {
      next.telegramBotToken = readSecret(f, 'telegramBotToken', stored.telegramBotToken, (value) =>
        /^\d{6,15}:[A-Za-z0-9_-]{25,80}$/.test(value) ? null : 'Copy the full bot token from @BotFather (looks like 123456789:ABCdef...).'
      );
      const chatId = f.raw('telegramChatId').replace(/\s/g, '');
      if (chatId && !/^-?\d{5,20}$/.test(chatId)) {
        f.fail('telegramChatId', 'Enter a numeric Telegram chat ID, or leave blank and click "Detect chat ID" after saving.');
      } else {
        next.telegramChatId = chatId;
      }
      // If bot token is present and chat ID is blank, try detecting it automatically right away!
      if (!f.invalid && next.telegramBotToken && !next.telegramChatId) {
        const found = await detectTelegramChatId(next.telegramBotToken);
        if (found.ok) next.telegramChatId = found.chatId;
      }
    }

    if (provider === 'meta') {
      next.phoneNumberId = readMetaId(f, 'phoneNumberId');
      next.businessAccountId = readMetaId(f, 'businessAccountId');
      next.token = readSecret(f, 'token', stored.token, (value) =>
        TOKEN.test(value) ? null : 'This is not a complete access token. Copy all of it and nothing else.'
      );
      next.templateName = f.raw('templateName');
      if (!/^[a-z0-9_]{1,60}$/.test(next.templateName)) {
        f.fail('templateName', 'Use up to 60 lowercase letters (a-z), digits and underscores.');
      }
      next.templateLanguage = f.raw('templateLanguage');
      if (!/^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(next.templateLanguage)) f.fail('templateLanguage', 'Choose a language.');
    }

    if (provider === 'greenapi') {
      const rawUrl = (f.raw('greenApiUrl') || 'https://api.green-api.com').replace(/\/+$/, '');
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'https:' || parsed.port !== '' || !/(^|\.)(green-api|greenapi)\.com$/i.test(parsed.hostname)) {
          f.fail('greenApiUrl', 'Use the HTTPS API URL from console.green-api.com (for example https://7103.api.greenapi.com).');
        } else {
          next.greenApiUrl = parsed.origin;
        }
      } catch {
        f.fail('greenApiUrl', 'Enter a valid Green API URL such as https://api.green-api.com.');
      }

      const instanceId = normaliseDigits(f.raw('greenInstanceId')).replace(/\s/g, '');
      if (instanceId && !/^\d{5,20}$/.test(instanceId)) {
        f.fail('greenInstanceId', 'Enter the numeric idInstance from console.green-api.com.');
      }
      next.greenInstanceId = instanceId;

      next.greenApiToken = readSecret(f, 'greenApiToken', stored.greenApiToken, (value) =>
        /^[A-Za-z0-9_-]{16,128}$/.test(value) ? null : 'Copy the full apiTokenInstance from console.green-api.com.'
      );
    }

    if (provider === 'callmebot') {
      next.callmebotKey = readSecret(f, 'callmebotKey', stored.callmebotKey, (value) =>
        /^[A-Za-z0-9_-]{4,64}$/.test(value) ? null : 'This is not an API key. Copy it from the message CallMeBot sent you.'
      );
    }
    if (f.invalid) return f.error();

    await saveWhatsAppSettings(next);
    refresh();
    if (provider === 'none') return success('WhatsApp alerts are off.');
    const missing = missingDetails(next);
    if (!missing.length) await sendMissedAlerts();
    return success(missing.length ? `Saved. Still missing: ${listFormat.format(missing)}.` : 'Saved. Send a test alert to see that it arrives.');
  });
}

/* ---------------------------------------------------------------- Trying it out */

/** Written so that nobody takes it for a client. */
function testAlert(): AlertMessage {
  const alert = buildAlert({
    id: null,
    name: 'TEST, not a real client',
    company: null,
    email: 'test@example.com',
    phone: null,
    type: 'website',
    is24h: false,
    message: 'This is a test from your CRM settings. Real requests look like this one.',
    extra: {},
  });
  return {
    ...alert,
    // Instead of a request number.
    parameters: ['TEST', ...alert.parameters.slice(1)],
    text: alert.text.replace(/^.*/, '*Test alert*'),
    privateText: '*Test alert* from your CRM settings. Real alerts have a request number and a link here.',
  };
}

export async function sendTestAlert(_state: ActionState | null, _form: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const settings = await getWhatsAppSettings();
    if (!isWhatsAppReady(settings)) return failure('Alerts are not set up yet. Fill in the form above and save it first.');
    if (!(await hit('whatsapp-test', '', 8, 15 * 60))) return failure(TOO_MANY);

    const result = await sendAlert(settings, testAlert(), { plainText: true });
    if (!result.ok) return failure(result.error);
    await sendMissedAlerts();
    const service =
      settings.provider === 'meta'
        ? 'WhatsApp'
        : settings.provider === 'telegram'
          ? 'Telegram'
          : settings.provider === 'greenapi'
            ? 'Green API'
            : 'CallMeBot';
    const dest = settings.provider === 'telegram' ? `chat ${settings.telegramChatId}` : `+${settings.recipient}`;
    return success(`${service} accepted the test alert for ${dest}. It should arrive within seconds.`);
  });
}

export async function detectTelegramChat(_state: ActionState | null, _form: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const settings = await getWhatsAppSettings();
    if (settings.provider !== 'telegram' || !settings.telegramBotToken) {
      return failure('Save your Telegram bot token first.');
    }
    if (!(await hit('telegram-detect', '', 12, 15 * 60))) return failure(TOO_MANY);
    const found = await detectTelegramChatId(settings.telegramBotToken);
    if (!found.ok) return failure(found.error);
    await saveWhatsAppSettings({ ...settings, telegramChatId: found.chatId });
    refresh();
    await sendMissedAlerts();
    return success(`Connected to Telegram chat "${found.title}" (${found.chatId}). Send a test alert below!`);
  });
}

export async function createAlertTemplate(_state: ActionState | null, _form: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const settings = await getWhatsAppSettings();
    if (settings.provider !== 'meta' || !settings.token || !settings.businessAccountId) {
      return failure('Save the WhatsApp Business account ID and the access token first.');
    }
    if (!(await hit('whatsapp-template', '', 10, 60 * 60))) return failure(TOO_MANY);

    const existing = await getTemplateStatus(settings);
    if (existing.state === 'error') return failure(existing.error);
    if (existing.state === 'found') {
      refresh();
      return success(`This template already exists: ${describeTemplate(existing.status, existing.reason).label.toLowerCase()}.`);
    }

    const result = await createTemplate(settings);
    if (!result.ok) return failure(result.error);
    refresh();
    return success('The template was sent to Meta for approval.');
  });
}

export async function registerSender(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const f = readForm(formData);
    const pin = normaliseDigits(f.raw('pin'));
    if (!/^\d{6}$/.test(pin)) {
      f.fail('pin', 'Enter 6 digits.');
      return f.error('');
    }
    const settings = await getWhatsAppSettings();
    if (settings.provider !== 'meta' || !settings.token || !settings.phoneNumberId) {
      return failure('Save the phone number ID and the access token first.');
    }
    // Meta blocks a number for days after ten attempts.
    if (!(await hit('whatsapp-register', '', 4, 60 * 60))) return failure(TOO_MANY);

    const result = await registerNumber(settings, pin);
    if (!result.ok) return failure(result.error);
    return success('The sender number is registered. Keep the PIN: Meta asks for it if you ever register the number again.');
  });
}
