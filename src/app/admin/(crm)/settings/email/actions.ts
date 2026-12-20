'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { missingEmailDetails } from '@/components/admin/settings/alert-text';
import { failure, success, type ActionState } from '@/lib/crm/action-state';
import { isEmail } from '@/lib/email';
import { runAction } from '@/server/action';
import { hit } from '@/server/auth/rate-limit';
import { requirePermission } from '@/server/auth/session';
import { buildEmail } from '@/server/email/message';
import { sendEmail } from '@/server/email/send';
import { readForm } from '@/server/form';
import { drainNotifications, requeueFailedAlerts } from '@/server/notifications';
import { getEmailSettings, isEmailReady, saveEmailSettings, senderAddress, type EmailSettings } from '@/server/settings';

// Nothing here may put the password into a message, a log line or the page.

const MAX_RECIPIENTS = 5;
const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const ALLOWED_SMTP_PORTS = new Set([465, 587, 2525]);
/** One address a mail header can't read as two. */
const PLAIN_ADDRESS = /^[^\s@,;:<>()[\]"\\]+@[^\s@,;:<>()[\]"\\]+$/;
const validAddress = (value: string) => isEmail(value) && PLAIN_ADDRESS.test(value);

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' });
const refresh = () => revalidatePath('/admin', 'layout');

export async function saveEmail(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const f = readForm(formData);
    const state = f.raw('enabled');
    if (state !== 'on' && state !== 'off') return failure('Choose whether alerts are emailed.');

    const stored = await getEmailSettings();
    if (state === 'off') {
      // The details stay for next time.
      await saveEmailSettings({ ...stored, enabled: false });
      refresh();
      return success('Email alerts are off.');
    }

    const next: EmailSettings = { ...stored, enabled: true };

    const recipients = [...new Set(f.raw('recipients').toLowerCase().split(/[\s,;]+/).filter(Boolean))];
    const wrong = recipients.find((r) => !validAddress(r));
    if (!recipients.length) f.fail('recipients', 'Enter at least one address.');
    else if (wrong) f.fail('recipients', `"${wrong.slice(0, 80)}" is not an email address.`);
    else if (recipients.length > MAX_RECIPIENTS) f.fail('recipients', `Up to ${MAX_RECIPIENTS} addresses.`);
    next.recipients = recipients;

    // Empty is allowed, so that people can save halfway through.
    next.host = f.raw('host').toLowerCase().replace(/\.$/, '');
    if (next.host && !HOST.test(next.host)) f.fail('host', 'Enter a server name such as smtppro.zoho.com, without https://.');

    const port = Number(f.raw('port'));
    if (Number.isInteger(port) && ALLOWED_SMTP_PORTS.has(port)) next.port = port;
    else f.fail('port', 'Use port 465 (SSL), 587 (STARTTLS), or 2525.');

    const security = f.raw('security');
    if (security === 'ssl' || security === 'starttls') next.security = security;
    else f.fail('security', 'Choose SSL or STARTTLS.');

    next.username = f.raw('username');
    if (/\s/.test(next.username) || next.username.length > 190) f.fail('username', 'Enter the username without spaces.');

    // Google shows app passwords in groups of four, with spaces that are not part of them.
    const typed = f.raw('password');
    const password = /^[a-z]{4}(?: [a-z]{4}){3}$/i.test(typed) ? typed.replace(/ /g, '') : typed;
    if (!password) next.password = f.checkbox('passwordRemove') ? '' : stored.password;
    else if (password.length > 500) f.fail('password', 'This is too long for a password.');
    else next.password = password;

    next.from = f.raw('from').toLowerCase();
    if (next.from && !validAddress(next.from)) f.fail('from', 'Enter one email address.');
    else if (!next.from && next.username && !validAddress(next.username)) {
      f.fail('from', 'Your username is not an email address, so enter the address the alerts come from.');
    }
    if (f.invalid) return f.error();

    await saveEmailSettings(next);
    refresh();
    const missing = missingEmailDetails(next);
    if (missing.length) return success(`Saved. Still missing: ${listFormat.format(missing)}.`);
    // Alerts that failed lately are tried again, now that the settings may work.
    await requeueFailedAlerts('email');
    after(() => drainNotifications());
    return success('Saved. Send a test email to see that it arrives.');
  });
}

export async function sendTestEmail(_state: ActionState | null, _form: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const settings = await getEmailSettings();
    if (!isEmailReady(settings)) return failure('Email alerts are not set up yet. Fill in the form above and save it first.');
    if (!(await hit('email-test', '', 8, 15 * 60))) return failure('That was a lot of attempts. Wait a while and try again.');

    const email = buildEmail(
      {
        id: null,
        name: 'TEST, not a real client',
        company: null,
        email: 'test@example.com',
        phone: null,
        type: 'website',
        is24h: false,
        message: 'This is a test from your CRM settings. Real requests look like this one.',
        extra: {},
      },
      { test: true }
    );
    const result = await sendEmail(settings, email);
    if (!result.ok) return failure(result.error);
    await requeueFailedAlerts('email');
    after(() => drainNotifications());
    return success(
      `The mail server accepted the test email from ${senderAddress(settings)} to ${listFormat.format(settings.recipients)}. ` +
        'It should arrive within a minute. If it does not, look in the spam folder.'
    );
  });
}
