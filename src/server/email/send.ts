import 'server-only';
import { createTransport } from 'nodemailer';
import { siteConfig } from '@/config/site';
import { senderAddress, type EmailSettings } from '../settings';
import type { SendResult } from '../whatsapp/providers';
import type { AlertEmail } from './message';

const TIMEOUT_MS = 15_000;

interface MailError {
  code?: string;
  responseCode?: number;
  response?: string;
  message?: string;
}

/** The server's own words help, but they are shown to staff and stored, so they are kept short. */
const serverSaid = (error: MailError) => {
  const said = (error.response ?? '').replace(/\s+/g, ' ').replace(/[A-Za-z0-9+/_=.-]{40,}/g, '[hidden]').trim();
  return said ? ` (The server said: ${said.slice(0, 220)})` : '';
};

/** What the people who run the studio can do about it. */
export function describeMailError(error: unknown, settings: Pick<EmailSettings, 'host' | 'port'>): string {
  const e = (error ?? {}) as MailError;
  const code = e.responseCode ?? 0;
  const where = `${settings.host}:${settings.port}`;
  const said = e.response ?? '';
  if (/5\.7\.14/.test(said)) {
    return `Google stopped the sign-in from the website's server. Open Gmail in a browser, confirm the security alert ("Was this you?"), then try again.${serverSaid(e)}`;
  }
  if (/5\.7\.9\b/.test(said)) return `Google wants an app password here, not the account's usual password.${serverSaid(e)}`;
  if (code === 525 || /unauthori[sz]ed ip/i.test(said)) {
    return `The mail service only accepts known IP addresses. Turn that off in its security settings, because the website's address can change.${serverSaid(e)}`;
  }
  if (/5\.4\.5|sending limit/i.test(said)) return `The mailbox reached its daily sending limit. It will be tried again.${serverSaid(e)}`;
  if (e.code === 'EAUTH' || e.code === 'ENOAUTH' || code === 534 || code === 535) {
    return `The mail server did not accept the username or the password. Gmail and Zoho need an app password, not your usual one.${serverSaid(e)}`;
  }
  if (e.code === 'EDNS') return `There is no mail server called ${settings.host}. Check the spelling.`;
  if (e.code === 'ETLS') {
    return `The secure connection to ${where} failed. Port 465 usually needs "SSL", and port 587 "STARTTLS".${serverSaid(e)}`;
  }
  if (e.code === 'ETIMEDOUT' || e.code === 'ECONNECTION' || e.code === 'ESOCKET') {
    return `${where} could not be reached. Check the server and the port, and that "SSL" or "STARTTLS" matches the port.`;
  }
  if (e.code === 'EENVELOPE' || code === 550 || code === 553 || code === 554) {
    return `The mail server refused the sender or a recipient. The sender has to be the address you sign in with, or one of its aliases.${serverSaid(e)}`;
  }
  if (code === 421 || code === 450 || code === 451 || code === 452) {
    return `The mail server is busy or limits how much you send. It will be tried again.${serverSaid(e)}`;
  }
  const detail = [e.code, code || null].filter(Boolean).join(' ');
  return `The email could not be sent${detail ? ` (${detail})` : ''}.${serverSaid(e)}`;
}

export async function sendEmail(settings: EmailSettings, email: AlertEmail): Promise<SendResult> {
  const transport = createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.security === 'ssl',
    requireTLS: settings.security === 'starttls',
    auth: { user: settings.username, pass: settings.password },
    // Introduces the website to the server, instead of the name of the hosting machine.
    name: new URL(siteConfig.url).hostname,
    connectionTimeout: TIMEOUT_MS,
    greetingTimeout: TIMEOUT_MS,
    socketTimeout: TIMEOUT_MS * 2,
    tls: { minVersion: 'TLSv1.2' },
  });
  try {
    const info = await transport.sendMail({
      from: { name: `${siteConfig.name} CRM`, address: senderAddress(settings) },
      to: settings.recipients,
      replyTo: email.replyTo ?? undefined,
      subject: email.subject,
      text: email.text,
      html: email.html,
      headers: {
        // Keeps out-of-office replies away: with Reply-To they would go to the client.
        'Auto-Submitted': 'auto-generated',
        'X-Auto-Response-Suppress': 'All',
      },
    });
    if (!info.accepted.length) {
      return { ok: false, error: `The mail server refused every recipient.${serverSaid({ response: info.response })}` };
    }
    if (info.rejected.length) console.warn(`[crm] Email alert not accepted for ${info.rejected.length} recipient(s)`);
    return { ok: true, id: info.messageId ? info.messageId.slice(0, 190) : null };
  } catch (error) {
    return { ok: false, error: describeMailError(error, settings).slice(0, 480) };
  } finally {
    transport.close();
  }
}
