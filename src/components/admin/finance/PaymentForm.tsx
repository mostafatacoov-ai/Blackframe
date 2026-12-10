'use client';

import { useMemo, useRef, useState } from 'react';
import Link from '@/components/admin/Link';
import { recordPayment } from '@/app/admin/(crm)/finance/payments/actions';
import { CURRENCIES, PAYMENT_METHODS } from '@/lib/crm/constants';
import { formatMoney } from '@/lib/crm/money';
import type { ClientChoice, ProjectChoice } from '@/server/lookups';
import type { PayableInvoice } from '@/server/payments';
import { ActionForm, Combobox, Field, Input, MoneyInput, Select, SubmitButton, Textarea } from '../form';
import { Panel } from '../ui';

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }));

/** For one invoice: the client, project and currency come from it. */
export function InvoicePaymentForm({
  invoiceId,
  currency,
  balance,
  today,
  cancelHref,
}: {
  invoiceId: number;
  currency: string;
  /** What is left to pay, as a decimal. */
  balance: string;
  today: string;
  cancelHref: string;
}) {
  return (
    <ActionForm action={recordPayment} className="max-w-3xl space-y-5">
      <input type="hidden" name="invoice_id" value={invoiceId} />
      <Panel title="Payment">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="amount" label="Amount" required hint="Change it when only a part was paid.">
            <MoneyInput name="amount" defaultValue={balance} defaultCurrency={currency} fixedCurrency />
          </Field>
          <PaymentDetails today={today} />
        </div>
      </Panel>
      <Buttons cancelHref={cancelHref} />
    </ActionForm>
  );
}

/** For a client without an invoice, such as a deposit. */
export function ClientPaymentForm({
  clientId: initialClient,
  projectId: initialProject,
  currency: initialCurrency,
  clients,
  projects,
  invoices,
  today,
  cancelHref,
}: {
  clientId: string;
  projectId: string;
  currency: string;
  clients: ClientChoice[];
  projects: ProjectChoice[];
  /** All invoices waiting for money, to point out the ones of the chosen client. */
  invoices: PayableInvoice[];
  today: string;
  cancelHref: string;
}) {
  const [clientId, setClientId] = useState(initialClient);
  const [projectId, setProjectId] = useState(initialProject);
  const [currency, setCurrency] = useState(initialCurrency);
  const currencyChosen = useRef(false);

  const clientProjects = useMemo(() => projects.filter((p) => String(p.clientId) === clientId), [projects, clientId]);
  const waiting = invoices.filter((i) => String(i.clientId) === clientId);

  return (
    <ActionForm action={recordPayment} className="max-w-3xl space-y-5">
      <Panel title="From">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="client_id" label="Client" required>
            <Combobox
              name="client_id"
              options={clients}
              value={clientId}
              onChange={(next) => {
                if (next === clientId) return;
                setClientId(next);
                setProjectId('');
                const client = clients.find((c) => c.value === next);
                if (client && !currencyChosen.current) setCurrency(client.currency);
              }}
              placeholder="Search clients"
            />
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
        </div>
        {waiting.length > 0 && (
          <div className="mt-4 rounded-lg border border-orange-400/25 bg-orange-400/10 px-4 py-3 text-sm text-zinc-200">
            <p>This client has invoices waiting for payment. If the money is for one of them, choose it here:</p>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
              {waiting.map((invoice) => (
                <li key={invoice.id}>
                  <Link href={`/admin/finance/payments/new?invoice=${invoice.id}`} className="crm-link whitespace-nowrap">
                    {invoice.number}
                  </Link>{' '}
                  <span className="whitespace-nowrap tabular-nums">({formatMoney(invoice.balance, invoice.currency)} left)</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Panel>
      <Panel title="Payment">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="amount" label="Amount" required>
            <Input name="amount" inputMode="decimal" dir="ltr" placeholder="0.00" />
          </Field>
          <Field name="currency" label="Currency">
            <Select
              name="currency"
              options={CURRENCY_OPTIONS}
              value={currency}
              onChange={(event) => {
                currencyChosen.current = true;
                setCurrency(event.target.value);
              }}
            />
          </Field>
          <PaymentDetails today={today} />
        </div>
      </Panel>
      <Buttons cancelHref={cancelHref} />
    </ActionForm>
  );
}

function PaymentDetails({ today }: { today: string }) {
  return (
    <>
      <Field name="paid_on" label="Received on" required>
        <Input type="date" name="paid_on" dir="ltr" defaultValue={today} max={today} />
      </Field>
      <Field name="method" label="Method">
        <Select name="method" options={PAYMENT_METHODS} defaultValue="bank" />
      </Field>
      <Field name="reference" label="Reference" hint="Transfer or cheque number.">
        <Input name="reference" maxLength={120} />
      </Field>
      <Field name="notes" label="Notes" className="sm:col-span-2">
        <Textarea name="notes" rows={2} maxLength={500} />
      </Field>
    </>
  );
}

function Buttons({ cancelHref }: { cancelHref: string }) {
  return (
    <div className="flex justify-end gap-2">
      <Link href={cancelHref} className="crm-btn-ghost">
        Cancel
      </Link>
      <SubmitButton>Record payment</SubmitButton>
    </div>
  );
}
