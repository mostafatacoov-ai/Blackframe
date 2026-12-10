import { ACTIVITY_KINDS, labelOf, type ActivityEntity } from '@/lib/crm/constants';
import { formatDateTime, formatRelative } from '@/lib/crm/dates';
import { listActivities } from '@/server/activities';
import { ActionForm, Select, SubmitButton, Textarea } from './form';
import { Panel } from './ui';
import { addNote } from '@/app/admin/(crm)/activity-actions';

/** Notes, calls and automatic entries for one record, with a box to add more. */
export async function Timeline({ entity, entityId }: { entity: ActivityEntity; entityId: number }) {
  const entries = await listActivities(entity, entityId);

  return (
    <Panel title="Activity">
      <ActionForm action={addNote} resetOnSuccess label="Add to activity" className="mb-6">
        <input type="hidden" name="entity" value={entity} />
        <input type="hidden" name="entityId" value={entityId} />
        <Textarea name="body" rows={2} aria-label="Note" placeholder="Write a note, or log a call or message" className="!min-h-[4.5rem]" />
        <div className="mt-2 flex items-center justify-between gap-2">
          <Select name="kind" aria-label="Kind" options={ACTIVITY_KINDS} defaultValue="note" className="h-9 w-36" />
          <SubmitButton variant="secondary">Add</SubmitButton>
        </div>
      </ActionForm>

      {entries.length === 0 ? (
        <p className="text-sm text-zinc-400">Nothing here yet.</p>
      ) : (
        <ol className="space-y-5">
          {entries.map((entry) => (
            <li key={entry.id} className="border-s border-white/10 ps-4">
              <p className="text-[13px] text-zinc-400">
                {entry.kind !== 'system' && <span className="font-medium text-zinc-200">{labelOf(ACTIVITY_KINDS, entry.kind)} · </span>}
                {entry.user_name && <bdi>{entry.user_name} · </bdi>}
                <time dateTime={entry.created_at.toISOString()} title={formatDateTime(entry.created_at)}>
                  {formatRelative(entry.created_at)}
                </time>
              </p>
              <p
                dir="auto"
                className={`mt-1 whitespace-pre-wrap break-words text-start text-sm ${entry.kind === 'system' ? 'text-zinc-300' : 'text-zinc-100'}`}
              >
                {entry.body}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
