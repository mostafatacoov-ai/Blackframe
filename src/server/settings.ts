import 'server-only';
import { cache } from 'react';
import { siteConfig } from '@/config/site';
import type { Currency } from '@/lib/crm/constants';
import { seal, unseal } from './crypto';
import { db } from './db';

/** Shown on invoices and used as form defaults. */
export interface BusinessSettings {
  name: string;
  address: string;
  email: string;
  phone: string;
  taxNumber: string;
  currency: Currency;
  /** Percent as text, for example "14" or "0". */
  taxRate: string;
  invoicePrefix: string;
  /** Days until an invoice is due. */
  paymentDays: number;
  paymentDetails: string;
  invoiceNotes: string;
}

export interface WhatsAppSettings {
  provider: 'none' | 'telegram' | 'greenapi' | 'meta' | 'callmebot';
  enabled: boolean;
  /** Who receives the alerts. Digits only, international format. */
  recipient: string;
  phoneNumberId: string;
  businessAccountId: string;
  templateName: string;
  templateLanguage: string;
  /** Decrypted on read. Never send it to the browser. */
  token: string;
  callmebotKey: string;
  greenApiUrl: string;
  greenInstanceId: string;
  /** Decrypted on read. Never send it to the browser. */
  greenApiToken: string;
  /** Decrypted on read. Never send it to the browser. */
  telegramBotToken: string;
  telegramChatId: string;
}

const BUSINESS_DEFAULTS: BusinessSettings = {
  name: siteConfig.name,
  address: '',
  email: siteConfig.email,
  phone: siteConfig.phoneDisplay,
  taxNumber: '',
  currency: 'EGP',
  taxRate: '0',
  invoicePrefix: 'BF',
  paymentDays: 14,
  paymentDetails: '',
  invoiceNotes: '',
};

const WHATSAPP_DEFAULTS: WhatsAppSettings = {
  provider: 'none',
  enabled: true,
  recipient: siteConfig.whatsapp,
  phoneNumberId: '',
  businessAccountId: '',
  templateName: 'new_request_alert',
  templateLanguage: 'en',
  token: '',
  callmebotKey: '',
  greenApiUrl: 'https://api.green-api.com',
  greenInstanceId: '',
  greenApiToken: '',
  telegramBotToken: '',
  telegramChatId: '',
};

async function readJson(name: string): Promise<Record<string, unknown>> {
  const row = await db.row<{ value: string | null }>('SELECT value FROM settings WHERE name = ?', [name]);
  if (!row?.value) return {};
  try {
    return JSON.parse(row.value) as Record<string, unknown>;
  } catch {
    console.error(`[crm] Setting "${name}" is not valid JSON; using defaults`);
    return {};
  }
}

const writeJson = (name: string, value: object) =>
  db.run(
    `INSERT INTO settings (name, value) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE value = VALUES(value)`,
    [name, JSON.stringify(value)]
  );

export const getBusinessSettings = cache(
  async (): Promise<BusinessSettings> => ({ ...BUSINESS_DEFAULTS, ...(await readJson('business')) })
);

export const saveBusinessSettings = (value: BusinessSettings) => writeJson('business', value);

// Kept in memory so that an alert can still go out when the database is briefly unreachable.
let lastWhatsApp: WhatsAppSettings | null = null;

export async function getWhatsAppSettings(): Promise<WhatsAppSettings> {
  const stored = (await readJson('whatsapp')) as Partial<WhatsAppSettings>;
  lastWhatsApp = {
    ...WHATSAPP_DEFAULTS,
    ...stored,
    token: stored.token ? (unseal(stored.token) ?? '') : '',
    callmebotKey: stored.callmebotKey ? (unseal(stored.callmebotKey) ?? '') : '',
    greenApiToken: stored.greenApiToken ? (unseal(stored.greenApiToken) ?? '') : '',
    telegramBotToken: stored.telegramBotToken ? (unseal(stored.telegramBotToken) ?? '') : '',
  };
  return lastWhatsApp;
}

export const lastKnownWhatsAppSettings = () => lastWhatsApp;

/** Pass the full settings. Credentials are encrypted before they are stored. */
export async function saveWhatsAppSettings(value: WhatsAppSettings): Promise<void> {
  await writeJson('whatsapp', {
    ...value,
    token: value.token ? seal(value.token) : '',
    callmebotKey: value.callmebotKey ? seal(value.callmebotKey) : '',
    greenApiToken: value.greenApiToken ? seal(value.greenApiToken) : '',
    telegramBotToken: value.telegramBotToken ? seal(value.telegramBotToken) : '',
  });
  lastWhatsApp = value;
}

export const isWhatsAppReady = (s: WhatsAppSettings) =>
  s.enabled &&
  ((s.provider === 'telegram' && s.telegramBotToken !== '' && s.telegramChatId !== '') ||
    (s.recipient !== '' &&
      ((s.provider === 'meta' && s.token !== '' && s.phoneNumberId !== '') ||
        (s.provider === 'greenapi' && s.greenInstanceId !== '' && s.greenApiToken !== '') ||
        (s.provider === 'callmebot' && s.callmebotKey !== ''))));

/* ---------------------------------------------------------------- Email alerts */

export type MailSecurity = 'ssl' | 'starttls';

/** An ordinary mailbox's outgoing (SMTP) server, such as Zoho Mail or Gmail. */
export interface EmailSettings {
  enabled: boolean;
  /** Who receives the alerts. */
  recipients: string[];
  host: string;
  port: number;
  /** "ssl" from the start (usually port 465), or "starttls" after connecting (usually 587). */
  security: MailSecurity;
  username: string;
  /** Decrypted on read. Never send it to the browser. */
  password: string;
  /** The sender. Empty means the username, which is usually an address. */
  from: string;
}

const EMAIL_DEFAULTS: EmailSettings = {
  enabled: false,
  recipients: [siteConfig.email],
  host: '',
  port: 465,
  security: 'ssl',
  username: '',
  password: '',
  from: '',
};

let lastEmail: EmailSettings | null = null;

export async function getEmailSettings(): Promise<EmailSettings> {
  const stored = (await readJson('email')) as Partial<EmailSettings>;
  lastEmail = {
    ...EMAIL_DEFAULTS,
    ...stored,
    recipients: Array.isArray(stored.recipients) ? stored.recipients.filter((r) => typeof r === 'string') : EMAIL_DEFAULTS.recipients,
    password: stored.password ? (unseal(stored.password) ?? '') : '',
  };
  return lastEmail;
}

export const lastKnownEmailSettings = () => lastEmail;

/** Pass the full settings. The password is encrypted before it is stored. */
export async function saveEmailSettings(value: EmailSettings): Promise<void> {
  await writeJson('email', { ...value, password: value.password ? seal(value.password) : '' });
  lastEmail = value;
}

/** The address the alerts come from. */
export const senderAddress = (s: EmailSettings) => s.from || s.username;

export const isEmailReady = (s: EmailSettings) =>
  s.enabled && s.recipients.length > 0 && s.host !== '' && s.username !== '' && s.password !== '' && senderAddress(s).includes('@');
