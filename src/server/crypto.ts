import 'server-only';
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { appSecret, dbConfig } from './env';

// Encrypts credentials kept in the settings table (the WhatsApp access token), so
// that a copy of the database alone doesn't expose them. The key never touches the
// database: it comes from APP_SECRET or, failing that, from the database password.

function key(): Buffer {
  const source = appSecret() ?? dbConfig()?.password;
  if (!source) throw new Error('No secret available to protect stored credentials. Set APP_SECRET.');
  return Buffer.from(hkdfSync('sha256', source, 'blackframe-crm', 'settings-v1', 32));
}

export function seal(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return `v1.${Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url')}`;
}

/** Null when the value can't be read, for example after the database password was changed. */
export function unseal(sealed: string): string | null {
  if (!sealed.startsWith('v1.')) return null;
  try {
    const raw = Buffer.from(sealed.slice(3), 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

/** Compares two secrets without leaking how much of them matched. */
export const secretsMatch = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
