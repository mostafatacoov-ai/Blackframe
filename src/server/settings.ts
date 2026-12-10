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
  provider: 'none' | 'meta' | 'callmebot';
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
  });
  lastWhatsApp = value;
}

export const isWhatsAppReady = (s: WhatsAppSettings) =>
  s.enabled &&
  s.recipient !== '' &&
  ((s.provider === 'meta' && s.token !== '' && s.phoneNumberId !== '') ||
    (s.provider === 'callmebot' && s.callmebotKey !== ''));
