'use client';

import { Printer } from 'lucide-react';

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="crm-btn-secondary">
      <Printer aria-hidden className="h-4 w-4" />
      Print / Save as PDF
    </button>
  );
}
