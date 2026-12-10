import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { SettingsHeader } from '@/components/admin/settings/SettingsHeader';
import { Badge, Panel, StatusBadge, TableScroll } from '@/components/admin/ui';
import { USER_ROLES } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import { enabledPermissions, hasPermission } from '@/lib/crm/permissions';
import { requirePermission } from '@/server/auth/session';
import { listTeam, type TeamMember } from '@/server/users';

export const metadata: Metadata = { title: 'Users & rules' };

export default async function TeamPage() {
  const actor = await requirePermission('settings');
  const team = await listTeam();
  const canHr = hasPermission(actor, 'hr');

  return (
    <>
      <SettingsHeader active="team" isOwner />
      <Panel
        title="Users & access rules"
        description="Create employee logins and choose each person's role and allowed CRM modules."
        className="max-w-5xl"
        flush
        actions={
          <Link href="/admin/settings/team/new" className="crm-btn-primary">
            Add user
          </Link>
        }
      >
        <TableScroll label="Users">
          <table className="crm-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Role</th>
                <th scope="col" className="hidden md:table-cell">
                  Access rules
                </th>
                <th scope="col" className="hidden sm:table-cell">
                  Last seen
                </th>
              </tr>
            </thead>
            <tbody>
              {team.map((member) => {
                const perms = enabledPermissions(member.role, member.permissions);
                return (
                  <tr key={member.id}>
                    <td className="min-w-[11rem]">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Link
                          href={`/admin/settings/team/${member.id}`}
                          dir="auto"
                          className="min-w-0 break-words font-medium text-white underline-offset-4 hover:underline"
                        >
                          {member.name}
                        </Link>
                        {member.id === actor.id && <span className="text-[13px] text-zinc-400">You</span>}
                        {member.is_active !== 1 && <Badge tone="danger">Deactivated</Badge>}
                      </span>
                      <span dir="ltr" className="mt-0.5 block break-all text-[13px] text-zinc-400">
                        {member.email}
                      </span>
                      {member.employee_id && canHr && (
                        <Link href={`/admin/hr/${member.employee_id}`} className="mt-0.5 inline-block text-xs text-amber-300/90 hover:underline">
                          HR profile →
                        </Link>
                      )}
                      <span className="block text-[13px] text-zinc-400 sm:hidden">
                        <LastSeen member={member} />
                      </span>
                    </td>
                    <td>
                      <StatusBadge options={USER_ROLES} value={member.role} />
                    </td>
                    <td className="hidden md:table-cell">
                      {member.role === 'owner' ? (
                        <Badge tone="accent">Full access (all modules)</Badge>
                      ) : perms.length === 0 ? (
                        <span className="text-[13px] text-zinc-500">Dashboard only</span>
                      ) : (
                        <div className="flex max-w-sm flex-wrap gap-1">
                          {perms.map((p) => (
                            <Badge key={p.key} tone="neutral">
                              {p.label}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="hidden whitespace-nowrap sm:table-cell">
                      <LastSeen member={member} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>
      </Panel>
    </>
  );
}

function LastSeen({ member }: { member: TeamMember }) {
  if (!member.last_seen_at) return <>Never signed in</>;
  return (
    <time dateTime={member.last_seen_at.toISOString()} title={formatDateTime(member.last_seen_at)}>
      {formatRelative(member.last_seen_at)}
    </time>
  );
}
