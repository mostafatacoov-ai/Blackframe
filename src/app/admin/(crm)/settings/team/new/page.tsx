import type { Metadata } from 'next';
import { MemberFields } from '@/components/admin/settings/MemberFields';
import { PasswordForm } from '@/components/admin/settings/PasswordForm';
import { PageHeader } from '@/components/admin/ui';
import { MIN_PASSWORD_LENGTH } from '@/server/auth/password';
import { requireOwner } from '@/server/auth/session';
import { addMember } from '../actions';

export const metadata: Metadata = { title: 'Add a person' };

export default async function NewMemberPage() {
  await requireOwner();
  return (
    <>
      <PageHeader back={{ href: '/admin/settings/team', label: 'Team' }} title="Add a person" />
      <div className="max-w-3xl">
        <PasswordForm action={addMember} minLength={MIN_PASSWORD_LENGTH} submitLabel="Create account" primary doneTitle="Account created">
          <div className="mb-4">
            <MemberFields />
          </div>
        </PasswordForm>
      </div>
    </>
  );
}
