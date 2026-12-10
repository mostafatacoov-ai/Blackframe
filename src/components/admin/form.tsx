'use client';

import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { unstable_rethrow } from 'next/navigation';
import { ChevronsUpDown, LoaderCircle, X } from 'lucide-react';
import { CURRENCIES } from '@/lib/crm/constants';
import { failure, type ActionState, type FormAction } from '@/lib/crm/action-state';
import { cn } from '@/lib/cn';
import { useToast } from './toast';

interface FormStatus {
  errors: Record<string, string>;
  /** What went wrong, for forms that show it themselves. */
  problem?: string;
  pending: boolean;
}

const FormContext = createContext<FormStatus>({ errors: {}, pending: false });
const FieldContext = createContext<{ id: string; invalid: boolean; describedBy?: string; required?: boolean } | null>(null);

export const useFormErrors = () => useContext(FormContext).errors;

/**
 * Shows the result, and turns a lost connection into a message instead of an error page. The toast can't
 * wait for an effect: the form may be gone by then, for example when its row was just deleted.
 */
const withToast =
  (action: FormAction, toast: ReturnType<typeof useToast>, inDialog: boolean): FormAction =>
  async (state, form) => {
    let result: ActionState;
    try {
      result = await action(state, form);
    } catch (error) {
      unstable_rethrow(error);
      result = failure('The server could not be reached. Check your connection and try again.');
    }
    // An open dialog covers the toasts, so it shows its own problems.
    if (result.message && (result.ok || !inDialog)) toast(result.ok, result.message);
    return result;
  };

/**
 * A form that runs a CRM server action. Shows the result as a toast and errors under
 * their fields, keeps what was typed when something is wrong, and blocks double submits.
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess,
  onSuccess,
  inDialog = false,
  label,
}: {
  action: FormAction;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  inDialog?: boolean;
  label?: string;
}) {
  const toast = useToast();
  const run = useMemo(() => withToast(action, toast, inDialog), [action, toast, inDialog]);
  const [state, dispatch, pending] = useActionState<ActionState | null, FormData>(run, null);
  const ref = useRef<HTMLFormElement>(null);
  const handled = useRef<ActionState | null>(null);
  const done = useRef(onSuccess);
  done.current = onSuccess;

  useEffect(() => {
    if (!state || handled.current === state) return;
    handled.current = state;
    if (state.ok) {
      if (resetOnSuccess) ref.current?.reset();
      done.current?.();
    } else {
      ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state, resetOnSuccess]);

  const status = useMemo(() => {
    const failed = state && !state.ok && !pending ? state : null;
    return { errors: (!state?.ok && state?.fieldErrors) || {}, problem: failed?.message, pending };
  }, [state, pending]);

  return (
    <form
      ref={ref}
      noValidate
      aria-label={label}
      className={className}
      // Not the `action` prop: React would clear the inputs after every submission, errors included.
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        // A half-filled date would arrive as an empty one and be lost without a word.
        const incomplete = Array.from(event.currentTarget.elements).find(
          (el): el is HTMLInputElement => el instanceof HTMLInputElement && el.validity.badInput
        );
        if (incomplete) {
          toast(false, 'Fill in the whole date and time, or clear it.');
          incomplete.focus();
          return;
        }
        const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
        startTransition(() => dispatch(form));
      }}
    >
      <FormContext.Provider value={status}>{children}</FormContext.Provider>
    </form>
  );
}

// Written out in full: Tailwind drops classes it can't find as plain text.
const BUTTON = {
  primary: 'crm-btn-primary',
  secondary: 'crm-btn-secondary',
  ghost: 'crm-btn-ghost',
  danger: 'crm-btn-danger',
  icon: 'crm-btn-icon',
} as const;

export function SubmitButton({
  children,
  variant = 'primary',
  className,
  ...props
}: { variant?: keyof typeof BUTTON } & ComponentProps<'button'>) {
  const { pending } = useContext(FormContext);
  return (
    <button type="submit" disabled={pending} className={cn(BUTTON[variant], className)} {...props}>
      {pending && <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Why the last attempt failed. Only for forms in a dialog; elsewhere a toast says it. */
function Problem() {
  const { problem } = useContext(FormContext);
  return (
    <p role="alert" className="mt-4 text-sm text-rose-300 empty:hidden">
      {problem}
    </p>
  );
}

/** Label, hint and error around one control. `name` must match the control's name. */
export function Field({
  name,
  label,
  hint,
  required,
  className,
  children,
}: {
  name: string;
  label: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const error = useFormErrors()[name];
  const describedBy = [error ? `${id}-error` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  const value = useMemo(() => ({ id, invalid: Boolean(error), describedBy, required }), [id, error, describedBy, required]);
  return (
    <div className={className}>
      <label htmlFor={id} className="crm-label">
        {label}
        {required && (
          <span aria-hidden className="text-amber-400">
            {' '}
            *
          </span>
        )}
      </label>
      <FieldContext.Provider value={value}>{children}</FieldContext.Provider>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-rose-300">
          {error}
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-zinc-400">
          {hint}
        </p>
      )}
    </div>
  );
}

const useControlProps = () => {
  const field = useContext(FieldContext);
  return field
    ? {
        id: field.id,
        'aria-invalid': field.invalid || undefined,
        'aria-describedby': field.describedBy,
        'aria-required': field.required || undefined,
      }
    : {};
};

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input dir="auto" autoComplete="off" {...useControlProps()} {...props} className={cn('crm-input', className)} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea dir="auto" rows={4} {...useControlProps()} {...props} className={cn('crm-input', className)} />;
}

export function Select({
  options,
  placeholder,
  className,
  ...props
}: {
  options: readonly { value: string; label: string }[];
  /** Adds an empty first choice. */
  placeholder?: string;
} & ComponentProps<'select'>) {
  return (
    <select {...useControlProps()} {...props} className={cn('crm-input', className)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Checkbox({ label, hint, className, ...props }: { label: ReactNode; hint?: ReactNode } & ComponentProps<'input'>) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 text-sm text-zinc-200', className)}>
      <input type="checkbox" {...props} className="mt-0.5 h-4 w-4 shrink-0 accent-amber-500" />
      <span>
        {label}
        {hint && <span className="mt-0.5 block text-[13px] text-zinc-400">{hint}</span>}
      </span>
    </label>
  );
}

/** Amount and currency side by side. Posts `name` and `currencyName`. */
export function MoneyInput({
  name,
  defaultValue,
  currencyName = 'currency',
  defaultCurrency,
  fixedCurrency,
  ...props
}: {
  name: string;
  defaultValue?: string | null;
  currencyName?: string;
  defaultCurrency: string;
  /** Show the currency without letting it be changed (and don't post it). */
  fixedCurrency?: boolean;
} & Omit<ComponentProps<'input'>, 'name' | 'defaultValue'>) {
  return (
    <div className="flex gap-2">
      <Input name={name} inputMode="decimal" dir="ltr" defaultValue={defaultValue ?? ''} placeholder="0.00" {...props} />
      {fixedCurrency ? (
        <span className="flex h-10 items-center rounded-lg border border-white/10 px-3 text-sm text-zinc-300">{defaultCurrency}</span>
      ) : (
        <select name={currencyName} defaultValue={defaultCurrency} aria-label="Currency" className="crm-input w-24 shrink-0">
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

export interface ComboOption {
  value: string;
  label: string;
  hint?: string;
}

/** So that the everyday spellings find each other: "احمد" and "أحمد", "José" and "Jose". */
const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036F\u064B-\u065F\u0670]/g, '')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .toLowerCase();

/** A select with type-to-filter, for long lists such as clients. Posts the chosen value under `name`. */
export function Combobox({
  name,
  options,
  defaultValue = '',
  value: controlled,
  onChange,
  placeholder = 'Search…',
  'aria-label': ariaLabel,
}: {
  name: string;
  options: readonly ComboOption[];
  /** Only when there is no Field around it. */
  'aria-label'?: string;
  defaultValue?: string;
  /** Pass `value` and `onChange` together to control it from outside. */
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const value = controlled ?? own;
  const selected = options.find((o) => o.value === value) ?? null;
  const [text, setText] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const control = useControlProps();
  const listId = useId();
  const hidden = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const matches = useMemo(() => {
    const term = fold(text ?? '').trim();
    const found = term ? options.filter((o) => fold(`${o.label} ${o.hint ?? ''}`).includes(term)) : options;
    return found.slice(0, 50);
  }, [options, text]);

  const choose = (next: string) => {
    if (controlled === undefined) setOwn(next);
    onChange?.(next);
    setText(null);
    setOpen(false);
  };

  // Opens with the current choice highlighted, or nothing, so that Enter never picks something else.
  const show = () => {
    if (!open) setActive(matches.findIndex((o) => o.value === value));
    setOpen(true);
  };

  // Go back to the first choice when the surrounding form is reset.
  useEffect(() => {
    const form = hidden.current?.form;
    if (!form) return;
    const reset = () => {
      setOwn(defaultValue);
      setText(null);
    };
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [defaultValue]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  return (
    <div className="relative">
      <input ref={hidden} type="hidden" name={name} value={value} />
      <input
        {...control}
        aria-label={ariaLabel}
        type="text"
        role="combobox"
        dir="auto"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
        placeholder={placeholder}
        className="crm-input pe-16"
        value={text ?? selected?.label ?? ''}
        onFocus={(e) => e.currentTarget.select()}
        onClick={show}
        onChange={(e) => {
          setText(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onBlur={() => {
          setOpen(false);
          // Clearing the text clears the choice; anything else half-typed goes back to it.
          if (text === '') choose('');
          else setText(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) return show();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((i) => Math.max(0, Math.min(matches.length - 1, i + step)));
          } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            if (matches[active]) choose(matches[active].value);
            else setOpen(false);
          } else if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
            setText(null);
          }
        }}
      />
      <span className="absolute inset-y-0 end-2 flex items-center gap-1 text-zinc-400">
        {value && (
          <button type="button" aria-label="Clear" onClick={() => choose('')} className="rounded p-1 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <ChevronsUpDown aria-hidden className="pointer-events-none h-4 w-4" />
      </span>
      {open && (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border border-white/15 bg-[#1c1c22] p-1 shadow-2xl"
        >
          {matches.length === 0 && <li className="px-3 py-2 text-sm text-zinc-400">No matches</li>}
          {matches.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === value}
              // mousedown, because the input's blur would close the list before a click lands.
              onMouseDown={(e) => {
                e.preventDefault();
                choose(o.value);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn('cursor-pointer rounded-md px-3 py-2 text-sm', i === active ? 'bg-white/10 text-white' : 'text-zinc-200')}
            >
              <span dir="auto" className="block truncate text-start">
                {o.label}
              </span>
              {o.hint && (
                <span dir="auto" className="block truncate text-start text-xs text-zinc-400">
                  {o.hint}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * A button that runs an action by itself, optionally asking first.
 *   <ActionButton action={deleteClient} fields={{ id }} confirm={{ title: 'Delete this client?', ... }}>Delete</ActionButton>
 */
export function ActionButton({
  action,
  fields,
  confirm,
  children,
  variant = 'secondary',
  className,
  ...props
}: {
  action: FormAction;
  fields?: Record<string, string | number>;
  confirm?: { title: string; body?: ReactNode; confirmLabel: string; danger?: boolean };
  variant?: keyof typeof BUTTON;
} & Omit<ComponentProps<'button'>, 'onClick' | 'type'>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const hidden = Object.entries(fields ?? {}).map(([name, value]) => (
    <input key={name} type="hidden" name={name} value={value} />
  ));

  if (!confirm) {
    return (
      <ActionForm action={action} className="contents">
        {hidden}
        <SubmitButton {...props} variant={variant} className={className}>
          {children}
        </SubmitButton>
      </ActionForm>
    );
  }

  return (
    <>
      <button type="button" className={cn(BUTTON[variant], className)} onClick={() => dialog.current?.showModal()} {...props}>
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-2rem)] max-w-md whitespace-normal rounded-2xl border border-white/15 bg-[#16161b] p-0 text-start text-zinc-100 shadow-2xl"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <ActionForm action={action} className="p-6" inDialog onSuccess={() => dialog.current?.close()}>
          {hidden}
          <h2 id={titleId} className="text-base font-semibold text-white">
            {confirm.title}
          </h2>
          {confirm.body && <div className="mt-2 text-sm text-zinc-300">{confirm.body}</div>}
          <Problem />
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="crm-btn-ghost" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <SubmitButton variant={confirm.danger ? 'danger' : 'primary'}>{confirm.confirmLabel}</SubmitButton>
          </div>
        </ActionForm>
      </dialog>
    </>
  );
}
