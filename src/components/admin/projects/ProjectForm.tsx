'use client';

import { useRef, useState } from 'react';
import Link from '@/components/admin/Link';
import { createProject, saveProject } from '@/app/admin/(crm)/projects/actions';
import { AREAS, servicesIn, statusesIn, type Area } from '@/lib/crm/areas';
import { CURRENCIES, PRIORITIES } from '@/lib/crm/constants';
import { toLocalInput } from '@/lib/crm/dates';
import type { PrintTicket } from '@/lib/crm/print';
import type { Choice, ClientChoice } from '@/server/lookups';
import { ActionForm, Checkbox, Combobox, Field, Input, Select, SubmitButton, Textarea } from '../form';
import { Panel } from '../ui';
import { PrintFields } from './PrintFields';

export interface ProjectFormValues {
  /** Null for a new project. */
  id: number | null;
  clientId: string;
  name: string;
  type: string;
  status: string;
  priority: string;
  is24h: boolean;
  startDate: string;
  deadline: string;
  assignedTo: string;
  url: string;
  description: string;
  /** Only used for print orders. */
  print: PrintTicket;
}

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }));

export function ProjectForm({
  area,
  values,
  money,
  clients,
  people,
  cancelHref,
}: {
  area: Area;
  values: ProjectFormValues;
  /** Only passed to owners. */
  money: { budget: string; currency: string } | null;
  clients: ClientChoice[];
  people: Choice[];
  cancelHref: string;
}) {
  const [clientId, setClientId] = useState(values.clientId);
  const [currency, setCurrency] = useState(money?.currency ?? '');
  const currencyChosen = useRef(values.id !== null);
  const deadline = useRef<HTMLInputElement>(null);
  const printing = area === 'printing';
  const { project } = AREAS[area];

  return (
    <ActionForm action={values.id ? saveProject : createProject} className="max-w-3xl space-y-5">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      {printing && <input type="hidden" name="type" value={values.type} />}

      <Panel title={project}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            name="client_id"
            label="Client"
            required
            className="sm:col-span-2"
            hint={
              values.id ? undefined : (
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
            <Combobox
              name="client_id"
              options={clients}
              value={clientId}
              onChange={(next) => {
                setClientId(next);
                // A new project is priced in the client's currency until someone picks another one.
                const client = clients.find((c) => c.value === next);
                if (client && !currencyChosen.current) setCurrency(client.currency);
              }}
              placeholder="Search clients"
            />
          </Field>
          <Field name="name" label={`${project} name`} required className="sm:col-span-2">
            <Input
              name="name"
              defaultValue={values.name}
              maxLength={200}
              placeholder={printing ? 'Replacement gears, 3 pieces' : undefined}
            />
          </Field>
          {!printing && (
            <Field name="type" label="Service">
              <Select name="type" options={servicesIn(area)} defaultValue={values.type} />
            </Field>
          )}
          <Field name="status" label="Status">
            <Select name="status" options={statusesIn(area)} defaultValue={values.status} />
          </Field>
          <Field name="priority" label="Priority">
            <Select name="priority" options={PRIORITIES} defaultValue={values.priority} />
          </Field>
          <Field name="assigned_to" label="Assigned to">
            <Select name="assigned_to" options={people} placeholder="Nobody yet" defaultValue={values.assignedTo} />
          </Field>
        </div>
      </Panel>

      {printing && <PrintFields values={values.print} />}

      <Panel title="Dates">
        <div className="grid gap-4 sm:grid-cols-2">
          <Checkbox
            name="is_24h"
            defaultChecked={values.is24h}
            label={`24-hour ${printing ? 'order' : 'project'}`}
            hint="Goes to the top of the list, with a countdown. An empty deadline becomes 24 hours from now."
            className="sm:col-span-2"
            onChange={(event) => {
              const input = deadline.current;
              if (event.target.checked && input && !input.value) input.value = toLocalInput(new Date(Date.now() + 86_400_000));
            }}
          />
          <Field name="start_date" label="Start date">
            <Input type="date" name="start_date" dir="ltr" defaultValue={values.startDate} />
          </Field>
          <Field name="deadline_at" label="Deadline" hint="Cairo time.">
            <Input
              ref={deadline}
              type="datetime-local"
              name="deadline_at"
              dir="ltr"
              defaultValue={values.deadline}
            />
          </Field>
        </div>
      </Panel>

      {money && (
        <Panel title="Budget" description="Only owners see this.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="budget" label="Agreed price">
              <Input name="budget" inputMode="decimal" dir="ltr" defaultValue={money.budget} placeholder="0.00" />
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
          </div>
        </Panel>
      )}

      <Panel title="Details">
        <div className="space-y-4">
          {!printing && (
            <Field name="url" label="Website address" hint="Where the project is, or will be, online.">
              <Input name="url" inputMode="url" dir="ltr" defaultValue={values.url} placeholder="example.com" maxLength={255} />
            </Field>
          )}
          <Field name="description" label="Description">
            <Textarea name="description" rows={6} defaultValue={values.description} />
          </Field>
        </div>
      </Panel>

      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{values.id ? 'Save changes' : `Create ${project.toLowerCase()}`}</SubmitButton>
      </div>
    </ActionForm>
  );
}
