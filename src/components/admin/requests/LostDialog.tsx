'use client';

import { useEffect, useId, useRef } from 'react';

/** Asks why a request was lost. Render it only while it should be open. */
export function LostDialog({ name, onConfirm, onClose }: { name: string; onConfirm: (reason: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/15 bg-[#16161b] p-0 text-start text-zinc-100 shadow-2xl"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      <form
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const reason = String(new FormData(e.currentTarget).get('reason') ?? '').trim();
          // Closing first gives the focus back to where it was.
          dialog.current?.close();
          onConfirm(reason);
        }}
      >
        <h2 id={`${id}-title`} className="text-base font-semibold text-white">
          Mark <bdi>{name}</bdi> as lost?
        </h2>
        <label htmlFor={`${id}-reason`} className="crm-label mt-4">
          Reason (optional)
        </label>
        <input
          id={`${id}-reason`}
          name="reason"
          dir="auto"
          maxLength={255}
          autoComplete="off"
          placeholder="For example: over their budget"
          className="crm-input"
        />
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="crm-btn-ghost" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="submit" className="crm-btn-primary">
            Mark as lost
          </button>
        </div>
      </form>
    </dialog>
  );
}
