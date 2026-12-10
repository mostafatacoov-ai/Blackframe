import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { SettingsHeader } from '@/components/admin/settings/SettingsHeader';
import { Badge, Panel, StatusBadge, TableScroll } from '@/components/admin/ui';
import { USER_ROLES } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import { requireOwner } from '@/server/auth/session';
import { listTeam, type TeamMember } from '@/server/users';

export const metadata: Metadata = { title: 'Team' };

export default async function TeamPage() {
  const owner = await requireOwner();
  const team = await listTeam();

  return (
    <>
      <SettingsHeader active="team" isOwner />
      <Panel
        title="People who can sign in"
        className="max-w-4xl"
        flush
        actions={
          <Link href="/admin/settings/team/new" className="crm-btn-primary">
            Add a person
          </Link>
        }
      >
        <TableScroll label="Team">
          <table className="crm-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Role</th>
                <th scope="col" className="hidden sm:table-cell">
                  Last seen
                </th>
              </tr>
            </thead>
            <tbody>
              {team.map((member) => (
                <tr key={member.id}>
                  <td className="min-w-[10rem]">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Link
                        href={`/admin/settings/team/${member.id}`}
                        dir="auto"
                        className="min-w-0 break-words font-medium text-white underline-offset-4 hover:underline"
                      >
                        {member.name}
                      </Link>
                      {member.id === owner.id && <span className="text-[13px] text-zinc-400">You</span>}
                      {member.is_active !== 1 && <Badge>Deactivated</Badge>}
                    </span>
                    <span dir="ltr" className="mt-0.5 block break-all text-[13px] text-zinc-400">
                      {member.email}
                    </span>
                    <span className="block text-[13px] text-zinc-400 sm:hidden">
                      <LastSeen member={member} />
                    </span>
                  </td>
                  <td>
                    <StatusBadge options={USER_ROLES} value={member.role} />
                  </td>
                  <td className="hidden whitespace-nowrap sm:table-cell">
                    <LastSeen member={member} />
                  </td>
                </tr>
              ))}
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
