import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ActionForm, Field, Input, SubmitButton } from '@/components/admin/form';
import { currentUser } from '@/server/auth/session';
import { db, isDatabaseConfigured } from '@/server/db';
import { login } from '../actions';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  let problem: string | null = null;
  if (!isDatabaseConfigured()) {
    problem = 'The CRM is not connected to a database yet.';
  } else {
    let target: string | null = null;
    try {
      if (await currentUser()) target = '/admin';
      else if (!(await db.row('SELECT id FROM users LIMIT 1'))) target = '/admin/setup';
    } catch (error) {
      console.error('[crm] Login page could not reach the database:', error);
      problem = 'The database is not answering right now. Try again in a minute.';
    }
    if (target) redirect(target);
  }

  const { next } = await searchParams;

  return (
    <>
      <h1 className="font-display text-xl font-semibold text-white">Sign in to the CRM</h1>
      {problem ? (
        <p role="alert" className="mt-3 text-sm text-rose-300">
          {problem}
        </p>
      ) : (
        <ActionForm action={login} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={typeof next === 'string' ? next : ''} />
          <Field name="email" label="Email" required>
            <Input name="email" type="email" autoComplete="username" autoFocus />
          </Field>
          <Field name="password" label="Password" required>
            <Input name="password" type="password" autoComplete="current-password" />
          </Field>
          <SubmitButton className="w-full">Sign in</SubmitButton>
        </ActionForm>
      )}
    </>
  );
}
