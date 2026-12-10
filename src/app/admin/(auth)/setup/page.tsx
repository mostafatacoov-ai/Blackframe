import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ActionForm, Field, Input, SubmitButton } from '@/components/admin/form';
import { db, isDatabaseConfigured } from '@/server/db';
import { setupKey } from '@/server/env';
import { createFirstOwner } from '../actions';

export const metadata: Metadata = { title: 'Set up' };

export default async function SetupPage() {
  if (!isDatabaseConfigured()) redirect('/admin/login');
  if (await db.row('SELECT id FROM users LIMIT 1')) redirect('/admin/login');

  return (
    <>
      <h1 className="font-display text-xl font-semibold text-white">Create the owner account</h1>
      {setupKey() ? (
        <ActionForm action={createFirstOwner} className="mt-6 space-y-4">
          <Field name="key" label="Setup key" required hint="The value of CRM_SETUP_KEY on the server.">
            <Input name="key" type="password" />
          </Field>
          <Field name="name" label="Your name" required>
            <Input name="name" autoComplete="name" />
          </Field>
          <Field name="email" label="Email" required>
            <Input name="email" type="email" autoComplete="username" />
          </Field>
          <Field name="password" label="Password" required hint="At least 10 characters.">
            <Input name="password" type="password" autoComplete="new-password" />
          </Field>
          <Field name="confirm" label="Repeat the password" required>
            <Input name="confirm" type="password" autoComplete="new-password" />
          </Field>
          <SubmitButton className="w-full">Create account</SubmitButton>
        </ActionForm>
      ) : (
        <p className="mt-3 text-sm text-zinc-300">
          Add a variable called CRM_SETUP_KEY in the website&apos;s environment settings, restart the site, then reload
          this page.
        </p>
      )}
    </>
  );
}
