'use client';

import { useId, useOptimistic, useState, useTransition, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { REQUEST_STATUSES, type RequestStatus } from '@/lib/crm/constants';
import type { FormAction } from '@/lib/crm/action-state';
import { setAssignee, setFollowUp, setRequestStatus } from '@/app/admin/(crm)/requests/actions';
import { useToast } from '../toast';
import { callAction } from './call-action';
import { ChoiceSelect } from './ChoiceSelect';
import { LostDialog } from './LostDialog';

// Each of these saves by itself, without an edit page. They show the new value at once and
// go back to the stored one when saving fails.

function useSave() {
  const toast = useToast();
  return async (action: FormAction, fields: Record<string, string | number>) => {
    const result = await callAction(action, fields);
    if (result.message) toast(result.ok, result.message);
  };
}

/**
 * For buttons that are gone once they have worked, such as "Mark as contacted". An ActionButton shows
 * its message after the page has updated, and by then it would no longer be there to do so.
 */
export function OneTimeButton({
  action,
  fields,
  className,
  children,
}: {
  action: FormAction;
  fields: Record<string, string | number>;
  className: string;
  children: ReactNode;
}) {
  const save = useSave();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className={className} onClick={() => start(() => save(action, fields))}>
      {pending && <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function StatusControl({ id, name, status }: { id: number; name: string; status: RequestStatus }) {
  const controlId = useId();
  const save = useSave();
  const [, start] = useTransition();
  const [shown, show] = useOptimistic(status);
  const [losing, setLosing] = useState(false);

  const change = (to: RequestStatus, lostReason = '') =>
    start(async () => {
      show(to);
      await save(setRequestStatus, { id, status: to, from: shown, lostReason });
    });

  return (
    <div>
      <label htmlFor={controlId} className="crm-label">
        Status
      </label>
      <ChoiceSelect
        id={controlId}
        value={shown}
        options={REQUEST_STATUSES}
        confirmLabel="Save"
        onChoose={(to) => (to === 'lost' ? setLosing(true) : change(to as RequestStatus))}
      />
      {losing && (
        <LostDialog
          name={name}
          onClose={() => setLosing(false)}
          onConfirm={(reason) => {
            setLosing(false);
            change('lost', reason);
          }}
        />
      )}
    </div>
  );
}

export function AssigneeControl({ id, assignedTo, users }: { id: number; assignedTo: string; users: { value: string; label: string }[] }) {
  const controlId = useId();
  const save = useSave();
  const [, start] = useTransition();
  const [shown, show] = useOptimistic(assignedTo);

  return (
    <div>
      <label htmlFor={controlId} className="crm-label">
        Assigned to
      </label>
      <ChoiceSelect
        id={controlId}
        value={shown}
        options={users}
        placeholder="Nobody"
        confirmLabel="Save"
        onChoose={(user) =>
          start(async () => {
            show(user);
            await save(setAssignee, { id, assignedTo: user });
          })
        }
      />
    </div>
  );
}

/** `value` is in the format of a datetime-local input. Give it a `key` of the same value, so that it follows the stored one. */
export function FollowUpControl({ id, value }: { id: number; value: string }) {
  const controlId = useId();
  const save = useSave();
  const [draft, setDraft] = useState(value);
  const [pending, start] = useTransition();
  const submit = (followUp: string) => start(() => save(setFollowUp, { id, followUp }));

  return (
    // The browser refuses to submit a half-filled date, which would otherwise arrive as an empty one.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!pending) submit(draft);
      }}
    >
      <label htmlFor={controlId} className="crm-label">
        Follow up on
      </label>
      <div className="flex gap-2">
        <input
          id={controlId}
          type="datetime-local"
          min="2000-01-01T00:00"
          max="2100-01-01T00:00"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="crm-input min-w-0 flex-1"
        />
        {draft !== value ? (
          <button type="submit" disabled={pending} className="crm-btn-secondary h-10">
            Save
          </button>
        ) : (
          value && (
            <button type="button" disabled={pending} className="crm-btn-ghost h-10" onClick={() => submit('')}>
              Clear
            </button>
          )
        )}
      </div>
    </form>
  );
}
