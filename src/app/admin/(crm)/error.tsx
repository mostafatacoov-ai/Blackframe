'use client';

import { useEffect } from 'react';

export default function CrmError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="crm-panel mx-auto mt-16 max-w-md p-8 text-center">
      <h1 className="font-display text-xl font-semibold text-white">This page couldn&apos;t load</h1>
      <p className="mt-2 text-sm text-zinc-400">
        The CRM may have lost its connection to the database for a moment. Your data is safe.
      </p>
      {error.digest && <p className="mt-3 text-xs text-zinc-400">Reference: {error.digest}</p>}
      <button type="button" onClick={reset} className="crm-btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
