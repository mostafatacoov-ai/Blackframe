'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CircleAlert, CircleCheck, X } from 'lucide-react';

interface Toast {
  id: number;
  ok: boolean;
  text: string;
}

const ToastContext = createContext<(ok: boolean, text: string) => void>(() => {});

/** const toast = useToast(); toast(true, 'Saved.'); */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const show = useCallback(
    (ok: boolean, text: string) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { id, ok, text }]);
      // Errors stay longer: they usually need reading twice.
      window.setTimeout(() => dismiss(id), ok ? 4500 : 10000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="crm-no-print pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-white/15 bg-[#1c1c22] p-3.5 text-sm text-zinc-100 shadow-2xl"
            style={{ animation: 'crm-toast-in 0.2s ease-out' }}
          >
            {t.ok ? (
              <CircleCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <CircleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            )}
            <p className="min-w-0 flex-1 break-words">{t.text}</p>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Messages shown after a redirect, as ?flash=created. Only these keys work, so a
// crafted link can't put words on the screen.
const FLASH: Record<string, [ok: boolean, text: string]> = {
  created: [true, 'Created.'],
  saved: [true, 'Changes saved.'],
  deleted: [true, 'Deleted.'],
  converted: [true, 'Client and project created from the request.'],
  welcome: [true, 'Your account is ready.'],
  denied: [false, "You don't have permission to open that page."],
};

export function FlashMessage() {
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const key = params.get('flash') ?? (params.get('denied') ? 'denied' : null);

  useEffect(() => {
    if (!key) return;
    const message = Object.hasOwn(FLASH, key) ? FLASH[key] : null;
    if (message) toast(...message);
    const rest = new URLSearchParams(window.location.search);
    rest.delete('flash');
    rest.delete('denied');
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
  }, [key, pathname, router, toast]);

  return null;
}
