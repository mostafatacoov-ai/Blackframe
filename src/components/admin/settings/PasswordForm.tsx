'use client';

import Link from '@/components/admin/Link';
import { useCallback, useState, type ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import type { FormAction } from '@/lib/crm/action-state';
import { ActionForm, Field, Input, SubmitButton } from '../form';
import { useToast } from '../toast';
import { Details, Panel } from '../ui';

// No i, l, o, 0 or 1: people read these out or type them from another screen.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/** For example 'k7wm-x2pa-9qhd-t4rz', about 79 bits. */
function generatePassword(): string {
  const chars: string[] = [];
  while (chars.length < 16) {
    for (const byte of crypto.getRandomValues(new Uint8Array(32))) {
      // Values past the last full round would make the first letters more likely.
      if (byte < 256 - (256 % ALPHABET.length) && chars.length < 16) chars.push(ALPHABET[byte % ALPHABET.length]);
    }
  }
  return chars.join('').replace(/(.{4})(?=.)/g, '$1-');
}

/**
 * A form in which an owner sets someone else's password. Once it has worked, the sign-in details are
 * shown one time, ready to be passed on. They come from the form itself: the server never sends a
 * password back.
 */
export function PasswordForm({
  action,
  email,
  minLength,
  title,
  submitLabel,
  primary,
  doneTitle,
  children,
}: {
  action: FormAction;
  /** Left out when the form has an email field of its own. */
  email?: string;
  minLength: number;
  title?: string;
  submitLabel: string;
  /** This is the main form on the page. */
  primary?: boolean;
  doneTitle: string;
  children?: ReactNode;
}) {
  const [password, setPassword] = useState('');
  const [shared, setShared] = useState<{ email: string; password: string } | null>(null);

  const run: FormAction = useCallback(
    async (state, form) => {
      const result = await action(state, form);
      if (result.ok) {
        setShared({
          // Stored in lower case.
          email: email ?? String(form.get('email')).trim().toLowerCase(),
          password: String(form.get('password')),
        });
      }
      return result;
    },
    [action, email]
  );

  if (shared) return <SignInDetails title={doneTitle} primary={primary} {...shared} />;

  return (
    <Panel title={title}>
      <ActionForm action={run} label={submitLabel}>
        {children}
        <Field
          name="password"
          label="Temporary password"
          required
          hint={`At least ${minLength} characters. You see it once more after saving, so that you can send it to them.`}
        >
          <div className="flex max-w-md gap-2">
            <Input
              name="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoCapitalize="none"
              spellCheck={false}
              className="font-mono"
            />
            <button type="button" className="crm-btn-secondary h-10" onClick={() => setPassword(generatePassword())}>
              Generate
            </button>
          </div>
        </Field>
        <div className="mt-6 flex justify-end gap-2">
          {primary && (
            <Link href="/admin/settings/team" className="crm-btn-ghost">
              Cancel
            </Link>
          )}
          <SubmitButton variant={primary ? 'primary' : 'secondary'}>{submitLabel}</SubmitButton>
        </div>
      </ActionForm>
    </Panel>
  );
}

function SignInDetails({
  title,
  primary,
  email,
  password,
}: {
  title: string;
  primary?: boolean;
  email: string;
  password: string;
}) {
  const toast = useToast();
  const address = `${siteConfig.url}/admin`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${address}\nEmail: ${email}\nPassword: ${password}`);
      toast(true, 'Copied.');
    } catch {
      toast(false, 'Your browser did not allow copying. Select the text instead.');
    }
  };

  return (
    <Panel title={title}>
      <div role="status">
        <p className="mb-5 text-sm text-zinc-300">
          Send these details to them now: the password is not shown again. Ask them to change it in Settings after signing in.
        </p>
        <Details
          rows={[
            ['Address', <span key="address" dir="ltr">{address}</span>],
            ['Email', <span key="email" dir="ltr">{email}</span>],
            ['Password', <span key="password" dir="ltr" className="break-all font-mono">{password}</span>],
          ]}
        />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Link href="/admin/settings/team" className="crm-btn-ghost">
          Back to the team
        </Link>
        <button type="button" className={primary ? 'crm-btn-primary' : 'crm-btn-secondary'} onClick={copy}>
          Copy details
        </button>
      </div>
    </Panel>
  );
}
