import type { Metadata } from 'next';
import { Pipeline, Sources, Tiles } from '@/components/admin/dashboard/figures';
import { Deadlines, FollowUps, MyTasks, WaitingRequests } from '@/components/admin/dashboard/lists';
import { Notices } from '@/components/admin/dashboard/Notices';
import { PageHeader } from '@/components/admin/ui';
import { formatDate, today } from '@/lib/crm/dates';
import { hasPermission } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { getDashboard } from '@/server/dashboard';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();
  const data = await getDashboard(user, now);
  const canWeb = data.areas.web;
  const canPrinting = data.areas.printing;
  const canAnyArea = canWeb || canPrinting;
  const canTasks = hasPermission(user, 'tasks');
  const canSettings = hasPermission(user, 'settings');

  return (
    <>
      <PageHeader title="Dashboard" description={formatDate(today(now))} />
      <Notices data={data} isOwner={canSettings} />

      {(canAnyArea || canTasks) && (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {canAnyArea && (
            <div className="min-w-0 space-y-5">
              <WaitingRequests list={data.waiting} now={now} anyRequests={data.done.requests} />
              <Deadlines list={data.deadlines} now={now} />
            </div>
          )}
          <div className="min-w-0 space-y-5">
            {canAnyArea && <FollowUps list={data.followUps} />}
            {canTasks && <MyTasks list={data.tasks} now={now} />}
          </div>
        </div>
      )}

      <div className="mt-5 space-y-5">
        <Tiles data={data} now={now} />
        {canAnyArea && data.done.requests && data.pipeline && data.closed && (
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
            {canWeb && <Pipeline area="web" data={data} />}
            {canPrinting && <Pipeline area="printing" data={data} />}
            {canWeb && canPrinting && <Sources sources={data.sources} />}
          </div>
        )}
      </div>
    </>
  );
}
