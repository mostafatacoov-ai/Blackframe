import type { Metadata } from 'next';
import Link from '@/components/admin/Link';
import { ListSearch } from '@/components/admin/clients/ListSearch';
import { QuickAdd } from '@/components/admin/tasks/QuickAdd';
import { TaskList } from '@/components/admin/tasks/TaskList';
import { EmptyState, FilterTabs, PageHeader, Pagination, Panel, withQuery } from '@/components/admin/ui';
import { requirePermission } from '@/server/auth/session';
import { parseId } from '@/server/form';
import { listTasks, taskCounts, taskGroup, type Task, type TaskFilter, type TaskGroup } from '@/server/tasks';

export const metadata: Metadata = { title: 'Tasks' };

const PATH = '/admin/tasks';
const PAGE_SIZE = 100;

const GROUPS: { key: TaskGroup; title: string }[] = [
  { key: 'overdue', title: 'Overdue' },
  { key: 'today', title: 'Today' },
  { key: 'upcoming', title: 'Upcoming' },
  { key: 'undated', title: 'No date' },
];

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission('tasks');
  const params = await searchParams;
  const filter: TaskFilter = {
    q: typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '',
    view: params.view === 'done' ? 'done' : 'open',
    who: params.who === 'all' ? 'all' : 'me',
  };
  // Defaults stay out of the address.
  const query = { who: filter.who === 'all' ? 'all' : '', view: filter.view === 'done' ? 'done' : '', q: filter.q };

  const now = new Date();
  const counts = await taskCounts(filter, user.id, now);
  const total = counts[filter.view];
  const page = Math.min(parseId(params.page) ?? 1, Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const tasks = total ? await listTasks(filter, user.id, PAGE_SIZE, (page - 1) * PAGE_SIZE) : [];

  const grouped: Record<TaskGroup, Task[]> = { overdue: [], today: [], upcoming: [], undated: [] };
  if (filter.view === 'open') for (const task of tasks) grouped[taskGroup(task.due_at, now)].push(task);

  const pagination = <Pagination page={page} pageSize={PAGE_SIZE} total={total} path={PATH} query={query} />;

  return (
    <>
      <PageHeader
        title="Tasks"
        actions={
          <Link href="/admin/tasks/new" className="crm-btn-primary">
            New task
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <FilterTabs
            label="Whose tasks"
            items={[
              { label: 'My tasks', href: withQuery(PATH, { ...query, who: '' }), active: filter.who === 'me' },
              { label: 'Everyone', href: withQuery(PATH, { ...query, who: 'all' }), active: filter.who === 'all' },
            ]}
          />
          <FilterTabs
            label="Open or done"
            items={[
              { label: 'To do', href: withQuery(PATH, { ...query, view: '' }), active: filter.view === 'open', count: counts.open },
              { label: 'Done', href: withQuery(PATH, { ...query, view: 'done' }), active: filter.view === 'done', count: counts.done },
            ]}
          />
        </div>
        <ListSearch
          path={PATH}
          q={filter.q}
          placeholder="Search tasks"
          keep={{ who: query.who, view: query.view }}
          clearHref={filter.q && withQuery(PATH, { ...query, q: '' })}
        />
      </div>

      <div className="space-y-5">
        {filter.view === 'open' && (
          <Panel flush>
            <QuickAdd />
          </Panel>
        )}

        {total === 0 ? (
          <Panel flush>
            <NoTasks filter={filter} />
          </Panel>
        ) : filter.view === 'done' ? (
          <Panel flush>
            <TaskList tasks={tasks} now={now} showLink label="Finished tasks" />
            {pagination}
          </Panel>
        ) : (
          <>
            {GROUPS.filter(({ key }) => grouped[key].length).map(({ key, title }) => (
              <Panel key={key} title={`${title} (${counts.groups[key]})`} flush>
                <TaskList tasks={grouped[key]} now={now} showLink label={title} />
              </Panel>
            ))}
            {total > PAGE_SIZE && <Panel flush>{pagination}</Panel>}
          </>
        )}
      </div>
    </>
  );
}

function NoTasks({ filter }: { filter: TaskFilter }) {
  if (filter.q) {
    return (
      <EmptyState
        title="No tasks match your search"
        action={
          filter.who === 'me' && (
            <Link
              href={withQuery(PATH, { who: 'all', view: filter.view === 'done' ? 'done' : '', q: filter.q })}
              className="crm-btn-secondary"
            >
              Search everyone&apos;s tasks
            </Link>
          )
        }
      >
        Try fewer words.
      </EmptyState>
    );
  }
  if (filter.view === 'done') {
    return <EmptyState title="Nothing finished yet">Tasks move here when you tick them.</EmptyState>;
  }
  return (
    <EmptyState
      title={filter.who === 'me' ? 'You have nothing to do' : 'There are no open tasks'}
      action={
        filter.who === 'me' && (
          <Link href={withQuery(PATH, { who: 'all' })} className="crm-btn-secondary">
            See everyone&apos;s tasks
          </Link>
        )
      }
    >
      Add a task above, or from the page of a project, client or request.
    </EmptyState>
  );
}
