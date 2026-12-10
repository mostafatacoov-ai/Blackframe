'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import Link from '@/components/admin/Link';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { createInvoice, saveInvoice } from '@/app/admin/(crm)/finance/invoices/actions';
import { CURRENCIES } from '@/lib/crm/constants';
import { addDays, isValidIsoDate } from '@/lib/crm/dates';
import { formatMoney } from '@/lib/crm/money';
import { cn } from '@/lib/cn';
import type { ClientChoice, ProjectChoice } from '@/server/lookups';
import { ActionForm, Combobox, Field, Input, Select, SubmitButton, Textarea, useFormErrors } from '../form';
import { Panel } from '../ui';
import { MAX_LINES, lineField, plainAmount, readFigures, type LineText } from './invoice-figures';

export interface InvoiceFormValues {
  /** Null for a new invoice. */
  id: number | null;
  clientId: string;
  projectId: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  lines: Omit<LineText, 'key'>[];
  discount: string;
  taxRate: string;
  notes: string;
}

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }));
const EMPTY_LINE = { description: '', quantity: '1', price: '' };

/** The amounts column lines up with the inputs beside it. */
const COLUMNS = 'md:grid-cols-[minmax(0,1fr)_5.5rem_7.5rem_7rem_4.5rem]';

export function InvoiceEditor({
  values,
  clients,
  projects,
  paymentDays,
  cancelHref,
}: {
  values: InvoiceFormValues;
  clients: ClientChoice[];
  projects: ProjectChoice[];
  /** Days until a new invoice is due. */
  paymentDays: number;
  cancelHref: string;
}) {
  const [clientId, setClientId] = useState(values.clientId);
  const [projectId, setProjectId] = useState(values.projectId);
  const [currency, setCurrency] = useState(values.currency);
  const [issueDate, setIssueDate] = useState(values.issueDate);
  const [dueDate, setDueDate] = useState(values.dueDate);
  const dueDateChosen = useRef(values.id !== null);
  const [lines, setLines] = useState<LineText[]>(() =>
    (values.lines.length ? values.lines : [EMPTY_LINE]).map((line, i) => ({ ...line, key: String(i + 1) }))
  );
  const [discount, setDiscount] = useState(values.discount);
  const [taxRate, setTaxRate] = useState(values.taxRate);

  const figures = useMemo(() => readFigures({ lines, discount, taxRate }), [lines, discount, taxRate]);
  const clientProjects = useMemo(() => projects.filter((p) => String(p.clientId) === clientId), [projects, clientId]);

  const chooseClient = (next: string) => {
    if (next === clientId) return;
    setClientId(next);
    setProjectId('');
    const client = clients.find((c) => c.value === next);
    // Prices that are already there were meant in the currency they were typed in.
    if (client && lines.every((line) => !line.price.trim())) setCurrency(client.currency);
  };

  return (
    <ActionForm action={values.id ? saveInvoice : createInvoice} className="max-w-3xl space-y-5">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <input type="hidden" name="items" value={JSON.stringify(lines)} />

      <Panel title="Invoice">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            name="client_id"
            label="Client"
            required
            hint={
              clientId ? undefined : (
                <>
                  Not in the list?{' '}
                  <Link href="/admin/clients/new" className="crm-link">
                    Add the client
                  </Link>{' '}
                  first.
                </>
              )
            }
          >
            <Combobox name="client_id" options={clients} value={clientId} onChange={chooseClient} placeholder="Search clients" />
          </Field>
          <Field
            name="project_id"
            label="Project"
            hint={!clientId ? 'Choose the client first.' : clientProjects.length ? undefined : 'This client has no projects.'}
          >
            <Combobox
              name="project_id"
              options={clientProjects}
              value={projectId}
              onChange={setProjectId}
              placeholder="No project"
            />
          </Field>
          <Field name="issue_date" label="Issue date" required>
            <Input
              type="date"
              name="issue_date"
              dir="ltr"
              value={issueDate}
              onChange={(event) => {
                const next = event.target.value;
                setIssueDate(next);
                if (!dueDateChosen.current && isValidIsoDate(next)) setDueDate(addDays(next, paymentDays));
              }}
            />
          </Field>
          <Field name="due_date" label="Due date" hint="Without one, the invoice never becomes overdue.">
            <Input
              type="date"
              name="due_date"
              dir="ltr"
              value={dueDate}
              onChange={(event) => {
                dueDateChosen.current = true;
                setDueDate(event.target.value);
              }}
            />
          </Field>
          <Field name="currency" label="Currency">
            <Select name="currency" options={CURRENCY_OPTIONS} value={currency} onChange={(e) => setCurrency(e.target.value)} />
          </Field>
        </div>
      </Panel>

      <Panel title="Lines">
        <Lines lines={lines} setLines={setLines} amounts={figures.amounts} />
      </Panel>

      <Panel title="Totals">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="grid grid-cols-2 gap-4 self-start">
            <Field name="discount" label="Discount" hint="An amount, before tax.">
              <Input
                name="discount"
                inputMode="decimal"
                dir="ltr"
                placeholder="0.00"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </Field>
            <Field name="tax_rate" label="Tax %">
              <Input
                name="tax_rate"
                inputMode="decimal"
                dir="ltr"
                placeholder="0"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            </Field>
          </div>
          <Totals figures={figures} currency={currency} />
        </div>
      </Panel>

      <Panel title="Notes">
        <Field name="notes" label="Shown on the invoice">
          <Textarea name="notes" rows={4} defaultValue={values.notes} />
        </Field>
      </Panel>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <p className="me-auto text-[13px] text-zinc-400">Saved as a draft. You mark it as sent on the next page.</p>
        <Link href={cancelHref} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{values.id ? 'Save changes' : 'Create invoice'}</SubmitButton>
      </div>
    </ActionForm>
  );
}

function Lines({
  lines,
  setLines,
  amounts,
}: {
  lines: LineText[];
  setLines: (lines: LineText[]) => void;
  amounts: Map<string, number>;
}) {
  const error = useFormErrors().items;
  const nextKey = useRef(lines.length + 1);
  const list = useRef<HTMLOListElement>(null);
  // Where the cursor goes after rows were added, moved or removed: the first of these that exists.
  const focusNext = useRef<string[]>([]);

  useEffect(() => {
    for (const selector of focusNext.current) {
      const target = list.current?.querySelector<HTMLElement>(selector);
      if (!target) continue;
      target.focus();
      break;
    }
    focusNext.current = [];
  }, [lines]);

  const partOf = (key: string, part: string) => `[data-line="${key}"] [data-part="${part}"]:not(:disabled)`;

  const change = (key: string, values: Partial<LineText>) =>
    setLines(lines.map((line) => (line.key === key ? { ...line, ...values } : line)));

  const add = () => {
    if (lines.length >= MAX_LINES) return;
    const key = String(nextKey.current++);
    focusNext.current = [partOf(key, 'description')];
    setLines([...lines, { ...EMPTY_LINE, key }]);
  };

  const remove = (index: number) => {
    const rest = lines.filter((_, i) => i !== index);
    if (!rest.length) rest.push({ ...EMPTY_LINE, key: String(nextKey.current++) });
    focusNext.current = [partOf(rest[Math.min(index, rest.length - 1)].key, 'description')];
    setLines(rest);
  };

  const move = (index: number, step: 1 | -1) => {
    const next = [...lines];
    const [line] = next.splice(index, 1);
    next.splice(index + step, 0, line);
    const [same, other] = step === 1 ? ['down', 'up'] : ['up', 'down'];
    focusNext.current = [partOf(line.key, same), partOf(line.key, other)];
    setLines(next);
  };

  /** Enter goes to the next line. It would otherwise submit an invoice that isn't finished. */
  const onEnter = (event: KeyboardEvent, index: number) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const next = lines[index + 1];
    if (next) list.current?.querySelector<HTMLElement>(partOf(next.key, 'description'))?.focus();
    else add();
  };

  return (
    <>
      <div aria-hidden className={cn('mb-1.5 hidden gap-x-2.5 text-[13px] font-medium text-zinc-300 md:grid', COLUMNS)}>
        <span>Description</span>
        <span>Quantity</span>
        <span>Unit price</span>
        <span className="text-end">Amount</span>
      </div>
      <ol ref={list} className="space-y-5 md:space-y-2.5">
        {lines.map((line, i) => {
          const amount = amounts.get(line.key);
          return (
            <li
              key={line.key}
              data-line={line.key}
              className="border-b border-[color:var(--crm-line)] pb-5 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0"
            >
              <div role="group" aria-label={`Line ${i + 1}`} className={cn('grid grid-cols-2 items-start gap-x-2.5 gap-y-3', COLUMNS)}>
                <Field
                  name={lineField(line.key, 'description')}
                  label="Description"
                  className="col-span-2 md:col-span-1 md:[&>label]:sr-only"
                >
                  <Textarea
                    data-part="description"
                    rows={1}
                    maxLength={500}
                    value={line.description}
                    onChange={(e) => change(line.key, { description: e.target.value })}
                    // One line high, and grows with the text where the browser can do that.
                    className="block !min-h-[2.5rem] resize-y !py-2 !leading-normal [field-sizing:content]"
                  />
                </Field>
                <Field name={lineField(line.key, 'quantity')} label="Quantity" className="md:[&>label]:sr-only">
                  <Input
                    inputMode="decimal"
                    dir="ltr"
                    value={line.quantity}
                    onChange={(e) => change(line.key, { quantity: e.target.value })}
                    onKeyDown={(e) => onEnter(e, i)}
                  />
                </Field>
                <Field name={lineField(line.key, 'price')} label="Unit price" className="md:[&>label]:sr-only">
                  <Input
                    inputMode="decimal"
                    dir="ltr"
                    placeholder="0.00"
                    value={line.price}
                    onChange={(e) => change(line.key, { price: e.target.value })}
                    onKeyDown={(e) => onEnter(e, i)}
                  />
                </Field>
                <p className="flex min-h-10 items-center gap-2 text-sm tabular-nums text-zinc-100 md:justify-end">
                  <span className="text-zinc-400 md:sr-only">Amount</span>
                  {amount === undefined ? <span className="text-zinc-400">–</span> : plainAmount(amount)}
                </p>
                <div className="flex items-center justify-end">
                  <div className="flex md:flex-col">
                    <button
                      type="button"
                      data-part="up"
                      disabled={i === 0}
                      aria-label={`Move line ${i + 1} up`}
                      title="Move up"
                      onClick={() => move(i, -1)}
                      className="crm-btn-icon md:h-6 md:w-8 md:rounded"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      data-part="down"
                      disabled={i === lines.length - 1}
                      aria-label={`Move line ${i + 1} down`}
                      title="Move down"
                      onClick={() => move(i, 1)}
                      className="crm-btn-icon md:h-6 md:w-8 md:rounded"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove line ${i + 1}`}
                    title="Remove"
                    onClick={() => remove(i)}
                    className="crm-btn-icon"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-rose-300">
          {error}
        </p>
      )}
      <button type="button" onClick={add} disabled={lines.length >= MAX_LINES} className="crm-btn-secondary mt-4">
        <Plus aria-hidden className="h-4 w-4" />
        Add line
      </button>
      {lines.length >= MAX_LINES && <p className="mt-2 text-[13px] text-zinc-400">An invoice can have up to {MAX_LINES} lines.</p>}
    </>
  );
}

function Totals({ figures, currency }: { figures: ReturnType<typeof readFigures>; currency: string }) {
  const { totals, amounts, lines, errors } = figures;
  // A half-typed price or rate is left out of the sum. Say so instead of showing a total that looks final.
  const incomplete = amounts.size < lines.length || Boolean(errors.tax_rate) || Boolean(errors.discount);
  const rows: [string, string][] = [
    ['Subtotal', formatMoney(totals.subtotal, currency)],
    ['Discount', formatMoney(-totals.discount, currency)],
    ['Tax', formatMoney(totals.tax, currency)],
  ];

  return (
    <div>
      <dl className="space-y-2 text-sm tabular-nums">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-zinc-400">{label}</dt>
            <dd className="text-zinc-100">{value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-[color:var(--crm-line)] pt-3 text-base font-semibold text-white">
          <dt>Total</dt>
          <dd>{formatMoney(totals.total, currency)}</dd>
        </div>
      </dl>
      {incomplete && (
        <p className="mt-3 text-[13px] text-zinc-300">
          {errors.discount ?? errors.tax_rate ?? 'Lines without a valid quantity and price are not in the total yet.'}
        </p>
      )}
    </div>
  );
}
