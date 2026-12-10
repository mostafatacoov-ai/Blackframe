import 'server-only';
import { SERVICE_TYPES, labelOf, type ServiceType } from '@/lib/crm/constants';
import { logActivity } from './activities';
import { db, transaction } from './db';
import { buildEmail } from './email/message';
import { sendEmail } from './email/send';
import { queueAlert } from './notifications';
import {
  getBusinessSettings,
  isEmailReady,
  isWhatsAppReady,
  lastKnownEmailSettings,
  lastKnownWhatsAppSettings,
} from './settings';
import { buildAlert, type AlertRequest } from './whatsapp/message';
import { sendAlert } from './whatsapp/providers';

export interface WebsiteRequest {
  name: string;
  email: string | null;
  phone: string | null;
  type: ServiceType;
  is24h: boolean;
  message: string;
  /** Extra answers, already labelled in English for the CRM: { 'Quantity': '3' }. */
  extra: Record<string, string>;
  locale: 'en' | 'ar' | null;
}

/** Stores a request from the website and queues its WhatsApp alert, both or neither. */
export async function saveWebsiteRequest(input: WebsiteRequest): Promise<{ id: number; duplicate: boolean }> {
  const now = new Date();

  // The same form sent twice (double click, a retry after a slow reply) is one request.
  const extra = Object.keys(input.extra).length ? JSON.stringify(input.extra) : null;
  const recent = await db.rows<{ id: number; name: string; is_24h: number; message: string | null; extra: string | null }>(
    `SELECT id, name, is_24h, message, extra FROM requests
     WHERE created_at > ? AND type = ? AND email <=> ? AND phone <=> ?
     ORDER BY id DESC LIMIT 20`,
    [new Date(now.getTime() - 15 * 60_000), input.type, input.email, input.phone]
  );
  // Compared here because the database ignores case and accents.
  const same = recent.find(
    (r) => r.name === input.name && r.message === input.message && r.extra === extra && (r.is_24h === 1) === input.is24h
  );
  if (same) return { id: same.id, duplicate: true };

  const { currency } = await getBusinessSettings();
  const id = await transaction(async (tx) => {
    const { insertId } = await tx.run(
      `INSERT INTO requests (name, email, phone, type, source, is_24h, priority, message, extra, locale, currency, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.name,
        input.email,
        input.phone,
        input.type,
        input.is24h ? 'offer24' : 'website',
        input.is24h,
        input.is24h ? 'urgent' : 'normal',
        input.message,
        extra,
        input.locale,
        currency,
        now,
        now,
      ]
    );
    await logActivity(
      {
        entity: 'request',
        entityId: insertId,
        body: `Received from the website: ${labelOf(SERVICE_TYPES, input.type)}${input.is24h ? ', 24-hour offer' : ''}`,
      },
      tx
    );
    await queueAlert(insertId, tx);
    return insertId;
  });
  return { id, duplicate: false };
}

let unsaved: number[] = [];

/**
 * Last resort when the database is down: an alert becomes the only copy of the request.
 * True only when one that holds all of it went out.
 */
export async function sendUnsavedRequest(input: WebsiteRequest): Promise<boolean> {
  const whatsapp = lastKnownWhatsAppSettings();
  const email = lastKnownEmailSettings();
  // Only Meta's alerts carry the client's details; the other services get a link to the CRM.
  const viaWhatsApp = whatsapp !== null && whatsapp.provider === 'meta' && isWhatsAppReady(whatsapp) ? whatsapp : null;
  const viaEmail = email !== null && isEmailReady(email) ? email : null;
  if (!viaWhatsApp && !viaEmail) return false;

  // The usual limits are in the database, so this one is kept here.
  const now = Date.now();
  unsaved = unsaved.filter((at) => at > now - 3_600_000);
  if (unsaved.length >= 20) return false;
  unsaved.push(now);

  const request: AlertRequest = { id: null, company: null, ...input };
  const sent = await Promise.all([
    viaEmail ? sendEmail(viaEmail, buildEmail(request)).then((r) => r.ok) : false,
    viaWhatsApp
      ? (() => {
          const message = buildAlert(request);
          return sendAlert(viaWhatsApp, message).then((r) => r.ok && message.complete);
        })()
      : false,
  ]);
  return sent.some(Boolean);
}
