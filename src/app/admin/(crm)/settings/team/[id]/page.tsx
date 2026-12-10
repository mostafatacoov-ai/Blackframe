import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { notFound } from 'next/navigation';
import { ActionButton, ActionForm, SubmitButton } from '@/components/admin/form';
import { MemberFields } from '@/components/admin/settings/MemberFields';
import { PasswordForm } from '@/components/admin/settings/PasswordForm';
import { Badge, PageHeader, Panel } from '@/components/admin/ui';
import { MIN_PASSWORD_LENGTH } from '@/server/auth/password';
import { requireOwner } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { getMember, type TeamMember } from '@/server/users';
import { resetPassword, setActive, updateMember } from '../actions';

export const metadata: Metadata = { title: 'Team' };

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const owner = await requireOwner();
  const id = parseId((await params).id);
  const member = id && (await getMember(id));
  if (!member) notFound();
  const isSelf = member.id === owner.id;

  return (
    <>
      <PageHeader
        back={{ href: '/admin/settings/team', label: 'Team' }}
        title={member.name}
        badges={member.is_active !== 1 && <Badge>Deactivated</Badge>}
      />
      <div className="max-w-3xl space-y-5">
        <Panel title="Details">
          <ActionForm action={updateMember} label="Details">
            <input type="hidden" name="id" value={member.id} />
            <MemberFields member={member} />
            <div className="mt-6 flex justify-end gap-2">
              <Link href="/admin/settings/team" className="crm-btn-ghost">
                Cancel
              </Link>
              <SubmitButton>Save</SubmitButton>
            </div>
          </ActionForm>
        </Panel>

        {isSelf ? (
          <p className="text-sm text-zinc-400">
            Change your password under{' '}
            <Link href="/admin/settings" className="crm-link">
              My account
            </Link>
            .
          </p>
        ) : (
          <>
            <PasswordForm
              action={resetPassword}
              email={member.email}
              minLength={MIN_PASSWORD_LENGTH}
              title="Password"
              submitLabel="Reset password"
              doneTitle="Password changed"
            >
              <input type="hidden" name="id" value={member.id} />
            </PasswordForm>
            <Access member={member} />
          </>
        )}
      </div>
    </>
  );
}

function Access({ member }: { member: TeamMember }) {
  if (member.is_active !== 1) {
    return (
      <Panel title="Access">
        <p className="mb-4 text-sm text-zinc-300">This person can&apos;t sign in. Their work and history are still here.</p>
        <ActionButton action={setActive} fields={{ id: member.id, active: 1 }}>
          Reactivate account
        </ActionButton>
      </Panel>
    );
  }
  return (
    <Panel title="Access">
      <p className="mb-4 text-sm text-zinc-300">
        When someone leaves, deactivate their account. Everything they did stays in the CRM, and you can reactivate it later.
      </p>
      <ActionButton
        action={setActive}
        fields={{ id: member.id, active: 0 }}
        variant="danger"
        confirm={{
          title: 'Deactivate this account?',
          body: (
            <>
              <bdi>{member.name}</bdi> is signed out everywhere and can&apos;t sign in until you reactivate the account. Their open tasks
              stay assigned to them.
            </>
          ),
          confirmLabel: 'Deactivate account',
          danger: true,
        }}
      >
        Deactivate account
      </ActionButton>
    </Panel>
  );
}
