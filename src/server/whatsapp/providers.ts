import 'server-only';
import { whatsappApiBase } from '../env';
import type { WhatsAppSettings } from '../settings';
import { ALERT_TEMPLATE, type AlertMessage } from './message';

export type SendResult = { ok: true; id: string | null } | { ok: false; error: string };

const GRAPH_VERSION = 'v27.0';
const TIMEOUT_MS = 12_000;

const graphUrl = (path: string) => `${whatsappApiBase() ?? 'https://graph.facebook.com'}/${GRAPH_VERSION}/${path}`;

interface GraphError {
  message?: string;
  code?: number;
  error_user_msg?: string;
  error_data?: { details?: string };
}

type GraphResponse<T> = { ok: true; data: T } | { ok: false; code: number; error: string };

// What the people who run the studio can do about the errors they are likely to meet.
const META_HELP: Record<number, string> = {
  10: 'The access token is missing a WhatsApp permission.',
  190: 'The access token has expired or was revoked. Create a permanent one for a system user and save it here.',
  200: 'The access token is missing a WhatsApp permission.',
  100: 'Meta did not recognise a value. Check the phone number ID and the WhatsApp Business account ID.',
  131005: 'The access token is missing a WhatsApp permission.',
  131021: 'The sender and the recipient are the same number. Alerts need a separate sender number.',
  131026: 'WhatsApp could not deliver to this number. Check that it is an active WhatsApp number.',
  131030: 'The recipient is not on the allowed list. Add the number under "To" on the API Setup page.',
  131042: 'Meta needs a valid payment method on the WhatsApp account.',
  131047: 'Plain messages only work for 24 hours after you message the sender number. Create the alert template.',
  132001: 'The message template does not exist or is not approved yet.',
  132015: 'Meta paused the message template. Check it in WhatsApp Manager.',
  132016: 'Meta disabled the message template. Create it again under another name.',
  133010: 'The sender number is not registered yet. Register it below.',
};

const TEMPLATE_PROBLEMS = new Set([132000, 132001, 132005, 132007, 132012, 132015, 132016]);

/**
 * Meta repeats the access token in some of its error messages, sometimes cut short. They are stored,
 * logged and shown to staff, so anything that could be one is taken out.
 */
const hideTokens = (text: string) => text.replace(/[A-Za-z0-9_|.-]{30,}/g, '[hidden]');

async function graph<T>(
  settings: Pick<WhatsAppSettings, 'token'>,
  path: string,
  init: { method?: 'GET' | 'POST'; body?: object } = {}
): Promise<GraphResponse<T>> {
  let response: Response;
  try {
    response = await fetch(graphUrl(path), {
      method: init.method ?? 'GET',
      headers: { Authorization: `Bearer ${settings.token}`, 'Content-Type': 'application/json' },
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
  } catch {
    return { ok: false, code: 0, error: 'WhatsApp could not be reached.' };
  }

  const json = (await response.json().catch(() => null)) as (T & { error?: GraphError }) | null;
  if (response.ok && json && !json.error) return { ok: true, data: json };

  const error = json?.error;
  const code = error?.code ?? 0;
  const detail = error?.error_data?.details ?? error?.error_user_msg ?? error?.message ?? `HTTP ${response.status}`;
  const help = META_HELP[code];
  return {
    ok: false,
    code,
    error: `${help ? `${help} ` : ''}(Meta${code ? ` ${code}` : ''}: ${hideTokens(detail)})`.slice(0, 480),
  };
}

type MessageResponse = { messages?: { id?: string }[] };

async function sendMeta(settings: WhatsAppSettings, message: AlertMessage, plainText: boolean): Promise<SendResult> {
  const send = (content: object) =>
    graph<MessageResponse>(settings, `${encodeURIComponent(settings.phoneNumberId)}/messages`, {
      method: 'POST',
      body: { messaging_product: 'whatsapp', recipient_type: 'individual', to: settings.recipient, ...content },
    });

  const template = await send({
    type: 'template',
    template: {
      name: settings.templateName,
      language: { code: settings.templateLanguage },
      components: [
        { type: 'body', parameters: message.parameters.map((text) => ({ type: 'text', text })) },
        { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: message.buttonSuffix }] },
      ],
    },
  });
  if (template.ok) return { ok: true, id: template.data.messages?.[0]?.id ?? null };
  if (!plainText || !TEMPLATE_PROBLEMS.has(template.code)) return template;

  // Until the template is approved, a plain message arrives if the owner wrote to the sender number in
  // the last 24 hours. Meta accepts it either way, so this never counts as delivered.
  const text = await send({ type: 'text', text: { preview_url: false, body: message.text } });
  if (!text.ok) return template;
  return {
    ok: false,
    error: `${template.error} A plain message was sent instead. It only arrives if you wrote to the sender number in the last 24 hours.`,
  };
}

async function sendCallMeBot(settings: WhatsAppSettings, message: AlertMessage): Promise<SendResult> {
  const url = new URL('/whatsapp.php', whatsappApiBase() ?? 'https://api.callmebot.com');
  url.searchParams.set('phone', `+${settings.recipient}`);
  // A third party's server handles this text, so it carries no client details.
  url.searchParams.set('text', message.privateText);
  url.searchParams.set('apikey', settings.callmebotKey);
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
    const body = (await response.text()).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    // It answers 2xx even for errors, so the body has to be checked.
    if (response.status === 200 && /message queued/i.test(body)) return { ok: true, id: null };
    return {
      ok: false,
      error: /apikey is invalid/i.test(body)
        ? 'CallMeBot did not accept the API key.'
        : `CallMeBot refused the message (HTTP ${response.status}).`,
    };
  } catch {
    return { ok: false, error: 'CallMeBot could not be reached.' };
  }
}

async function sendGreenApi(settings: WhatsAppSettings, message: AlertMessage): Promise<SendResult> {
  const base = (whatsappApiBase() ?? (settings.greenApiUrl || 'https://api.green-api.com')).replace(/\/+$/, '');
  const url = `${base}/waInstance${encodeURIComponent(settings.greenInstanceId)}/sendMessage/${encodeURIComponent(settings.greenApiToken)}`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId: `${settings.recipient}@c.us`, message: message.text }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
    const json = (await response.json().catch(() => null)) as { idMessage?: string; message?: string; error?: string } | null;
    if (response.ok && json?.idMessage) return { ok: true, id: String(json.idMessage).slice(0, 190) };
    if (response.status === 401 || response.status === 403) {
      return { ok: false, error: 'Green API rejected the Instance ID or API token. Check both values in console.green-api.com.' };
    }
    if (response.status === 466) {
      return { ok: false, error: 'Green API monthly quota reached on this instance.' };
    }
    const detail = json?.message ?? json?.error ?? `HTTP ${response.status}`;
    const hint = /not authorized|qr/i.test(detail) ? ' Scan the QR code in console.green-api.com first.' : '';
    return { ok: false, error: `Green API refused the message (${hideTokens(detail)}).${hint}`.slice(0, 480) };
  } catch {
    return { ok: false, error: 'Green API could not be reached. Check the API URL and try again.' };
  }
}

async function sendTelegram(settings: WhatsAppSettings, message: AlertMessage): Promise<SendResult> {
  const base = (whatsappApiBase() ?? 'https://api.telegram.org').replace(/\/+$/, '');
  const url = `${base}/bot${encodeURIComponent(settings.telegramBotToken)}/sendMessage`;

  // Extract optional WhatsApp reply link and CRM link to show as one-tap inline buttons.
  const buttons: { text: string; url: string }[] = [];
  const waMatch = message.text.match(/Reply:\s*(https:\/\/wa\.me\/\d+)/);
  if (waMatch) buttons.push({ text: '💬 Reply on WhatsApp', url: waMatch[1] });
  const crmMatch = message.text.match(/CRM:\s*(https?:\/\/\S+)/);
  if (crmMatch) buttons.push({ text: '📂 Open in CRM', url: crmMatch[1] });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: settings.telegramChatId,
        text: message.text.replace(/\*/g, ''),
        disable_web_page_preview: true,
        ...(buttons.length ? { reply_markup: { inline_keyboard: [buttons] } } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      result?: { message_id?: number };
      description?: string;
    } | null;
    if (response.ok && json?.ok) {
      return { ok: true, id: json.result?.message_id ? String(json.result.message_id) : null };
    }
    const detail = json?.description ?? `HTTP ${response.status}`;
    const hint = /chat not found|bot was blocked/i.test(detail)
      ? ' Open your bot in Telegram and tap Start (or send it "hi") first.'
      : '';
    return { ok: false, error: `Telegram refused the message (${hideTokens(detail)}).${hint}`.slice(0, 480) };
  } catch {
    return { ok: false, error: 'Telegram could not be reached. Try again in a moment.' };
  }
}

/** Finds the latest chat ID that messaged this Telegram bot via getUpdates. */
export async function detectTelegramChatId(botToken: string): Promise<{ ok: true; chatId: string; title: string } | { ok: false; error: string }> {
  const base = (whatsappApiBase() ?? 'https://api.telegram.org').replace(/\/+$/, '');
  try {
    const response = await fetch(`${base}/bot${encodeURIComponent(botToken)}/getUpdates?limit=20`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      description?: string;
      result?: Array<{
        message?: { chat?: { id: number; first_name?: string; title?: string; username?: string } };
        channel_post?: { chat?: { id: number; first_name?: string; title?: string; username?: string } };
      }>;
    } | null;
    if (!response.ok || !json?.ok) {
      return { ok: false, error: `Telegram rejected the bot token (${hideTokens(json?.description ?? `HTTP ${response.status}`)}).` };
    }
    const updates = json.result ?? [];
    for (let i = updates.length - 1; i >= 0; i--) {
      const chat = updates[i].message?.chat ?? updates[i].channel_post?.chat;
      if (chat?.id !== undefined) {
        const title = chat.title || chat.first_name || chat.username || String(chat.id);
        return { ok: true, chatId: String(chat.id), title };
      }
    }
    return { ok: false, error: 'No messages found yet. Open your bot in Telegram, send "hi", then try again.' };
  } catch {
    return { ok: false, error: 'Telegram could not be reached.' };
  }
}

/** `plainText` also tries an ordinary message while the template is not approved yet. */
export async function sendAlert(
  settings: WhatsAppSettings,
  message: AlertMessage,
  { plainText = false }: { plainText?: boolean } = {}
): Promise<SendResult> {
  if (settings.provider === 'meta') return sendMeta(settings, message, plainText);
  if (settings.provider === 'telegram') return sendTelegram(settings, message);
  if (settings.provider === 'greenapi') return sendGreenApi(settings, message);
  if (settings.provider === 'callmebot') return sendCallMeBot(settings, message);
  return { ok: false, error: 'Phone alerts are not set up.' };
}

/* ---------------------------------------------------------------- Set-up helpers for the settings page */

export type TemplateStatus =
  | { state: 'missing' }
  | { state: 'found'; status: string; reason: string | null }
  | { state: 'error'; error: string };

export async function getTemplateStatus(settings: WhatsAppSettings): Promise<TemplateStatus> {
  const query = new URLSearchParams({ name: settings.templateName, fields: 'name,language,status,rejected_reason' });
  const result = await graph<{ data?: { name: string; language: string; status: string; rejected_reason?: string }[] }>(
    settings,
    `${encodeURIComponent(settings.businessAccountId)}/message_templates?${query}`
  );
  if (!result.ok) return { state: 'error', error: result.error };
  const match = result.data.data?.find(
    (t) => t.name === settings.templateName && t.language === settings.templateLanguage
  );
  if (!match) return { state: 'missing' };
  const reason = match.rejected_reason && match.rejected_reason !== 'NONE' ? match.rejected_reason : null;
  return { state: 'found', status: match.status, reason };
}

/** Submits the alert template to Meta for approval. */
export async function createTemplate(settings: WhatsAppSettings): Promise<SendResult> {
  const result = await graph<{ id?: string }>(
    settings,
    `${encodeURIComponent(settings.businessAccountId)}/message_templates`,
    {
      method: 'POST',
      body: { name: settings.templateName, language: settings.templateLanguage, ...ALERT_TEMPLATE },
    }
  );
  return result.ok ? { ok: true, id: result.data.id ?? null } : result;
}

/** A real (non-test) sender number has to be registered once, and Meta only offers that through the API. */
export async function registerNumber(settings: WhatsAppSettings, pin: string): Promise<SendResult> {
  const result = await graph<{ success?: boolean }>(
    settings,
    `${encodeURIComponent(settings.phoneNumberId)}/register`,
    { method: 'POST', body: { messaging_product: 'whatsapp', pin } }
  );
  return result.ok ? { ok: true, id: null } : result;
}
