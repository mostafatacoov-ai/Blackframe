import { quickAddTask } from '@/app/admin/(crm)/tasks/actions';
import { ActionForm, Input, SubmitButton } from '../form';
import type { TaskLink } from './task-links';

/** Adds a task from its title and, if it has one, the day it is due. */
export function QuickAdd({ link = null }: { link?: TaskLink | null }) {
  return (
    <ActionForm action={quickAddTask} resetOnSuccess label="Add a task" className="flex flex-wrap items-center gap-2 p-3 sm:px-4">
      {link && (
        <>
          <input type="hidden" name="link" value={link.kind} />
          <input type="hidden" name="linkId" value={link.id} />
        </>
      )}
      <Input name="title" aria-label="New task" placeholder="Add a task" maxLength={255} className="min-w-0 flex-[1_1_14rem]" />
      <label className="flex items-center gap-2 text-[13px] text-zinc-400">
        Due
        <Input type="date" name="due" dir="ltr" aria-label="Due date, optional" className="w-40" />
      </label>
      <SubmitButton variant="secondary" className="h-10">
        Add
      </SubmitButton>
    </ActionForm>
  );
}
