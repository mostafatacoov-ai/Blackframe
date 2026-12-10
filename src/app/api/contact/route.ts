import { after, NextResponse } from 'next/server';
import { isLocale, offer24 } from '@/config/site';
import { projectTypes, type ApiResponse, type ContactErrorCode, type ContactFormData, type ProjectType } from '@/types';
import { normaliseDigits } from '@/lib/crm/money';
import { isEmail } from '@/lib/email';
import { clientKey, hit } from '@/server/auth/rate-limit';
import { saveWebsiteRequest, sendUnsavedRequest, type WebsiteRequest } from '@/server/intake';
import { drainNotifications } from '@/server/notifications';

export const dynamic = 'force-dynamic';

const PHONE_RE = /^[+\d][\d\s().-]*$/;
const LIMITS = { name: 120, email: 190, phone: 40, message: 5000, fileLink: 500, quantity: 60, size: 160 };
const MAX_BODY = 40_000;

const fail = (code: ContactErrorCode, status: number) =>
  NextResponse.json<ApiResponse>({ success: false, code }, { status });

const clean = (value: unknown) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : '';

/** Reads the body, giving up as soon as it passes the limit. Returns null when it is too big. */
async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString('utf8');
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
}

export async function POST(request: Request) {
  let body: Partial<ContactFormData>;
  try {
    const text = await readBody(request);
    if (text === null) return fail('too_long', 413);
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fail('missing_fields', 400);
    body = parsed as Partial<ContactFormData>;
  } catch {
    return fail('missing_fields', 400);
  }

  // Honeypot filled in: almost certainly a bot. Pretend it worked.
  if (body.bf_check) {
    console.warn('[contact] Honeypot filled in, request dropped.');
    return NextResponse.json<ApiResponse>({ success: true });
  }

  const name = clean(body.fullName);
  const email = clean(body.businessEmail).toLowerCase();
  const phone = normaliseDigits(clean(body.phoneNumber));
  const message = clean(body.projectOverview);
  const type: ProjectType = projectTypes.includes(body.projectType as ProjectType)
    ? (body.projectType as ProjectType)
    : 'other';

  const print = type === 'print3d' && body.print && typeof body.print === 'object' ? body.print : {};
  const fileLink = clean(print.fileLink);
  const quantity = clean(print.quantity);
  const size = clean(print.size);

  const tooLong = (value: string, max: number) => Array.from(value).length > max;
  if (
    tooLong(name, LIMITS.name) ||
    tooLong(email, LIMITS.email) ||
    tooLong(phone, LIMITS.phone) ||
    tooLong(message, LIMITS.message) ||
    tooLong(fileLink, LIMITS.fileLink) ||
    tooLong(quantity, LIMITS.quantity) ||
    tooLong(size, LIMITS.size)
  ) {
    return fail('too_long', 400);
  }

  if (!name || !email || !message) return fail('missing_fields', 400);
  if (!isEmail(email)) return fail('invalid_email', 400);
  if (phone && (!PHONE_RE.test(phone) || phone.replace(/\D/g, '').length < 6)) return fail('invalid_phone', 400);
  // The 24-hour promise needs a fast way to reach the client.
  const is24h = offer24.enabled && body.offer24 === true && type === 'website';
  if (is24h && !phone) return fail('invalid_phone', 400);

  const input: WebsiteRequest = {
    name,
    email,
    phone: phone || null,
    type,
    is24h,
    message,
    extra: {
      ...(fileLink && { 'File link': fileLink }),
      ...(quantity && { Quantity: quantity }),
      ...(size && { Size: size }),
    },
    locale: typeof body.locale === 'string' && isLocale(body.locale) ? body.locale : null,
  };

  try {
    const allowed = (await hit('contact', await clientKey(), 6, 10 * 60)) && (await hit('contact-all', '', 300, 3600));
    if (!allowed) return fail('rate_limited', 429);
    const { duplicate } = await saveWebsiteRequest(input);
    // The visitor doesn't wait for WhatsApp.
    if (!duplicate) after(() => drainNotifications());
    return NextResponse.json<ApiResponse>({ success: true });
  } catch (error) {
    console.error('[contact] The request could not be saved:', error);
  }

  if (await sendUnsavedRequest(input).catch(() => false)) return NextResponse.json<ApiResponse>({ success: true });

  // Never claim success for a request nobody will see. The form offers WhatsApp instead.
  return fail('server_error', 503);
}
