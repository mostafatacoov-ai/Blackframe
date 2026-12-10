'use client';

import { useState } from 'react';
import Link from '@/components/admin/Link';
import { AREAS, servicesIn, type Area } from '@/lib/crm/areas';
import { convertToProject } from '@/app/admin/(crm)/requests/actions';
import { ActionForm, Combobox, Field, Input, MoneyInput, Select, SubmitButton, Textarea, type ComboOption } from '../form';
import { PrintFields } from '../projects/PrintFields';
import { Panel } from '../ui';

export interface ConvertDefaults {
  clientId: string;
  /** Why this client was suggested. */
  clientHint?: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  projectName: string;
  type: string;
  deadline: string;
  deadlineHint: string;
  description: string;
  /** By field name. */
  print: Record<string, string>;
}

export function ConvertForm({
  area,
  requestId,
  requestHref,
  clients,
  defaults,
  money,
}: {
  area: Area;
  requestId: number;
  requestHref: string;
  clients: ComboOption[];
  defaults: ConvertDefaults;
  /** Owners only: team members don't see budgets. */
  money: { budget: string; currency: string } | null;
}) {
  const [mode, setMode] = useState<'existing' | 'new'>(defaults.clientId ? 'existing' : 'new');
  const [clientId, setClientId] = useState(defaults.clientId);
  const { project } = AREAS[area];
  const printing = area === 'printing';

  const choice = (value: typeof mode, label: string) => (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-200">
      <input
        type="radio"
        name="clientMode"
        value={value}
        checked={mode === value}
        onChange={() => setMode(value)}
        className="h-4 w-4 accent-amber-500"
      />
      {label}
    </label>
  );

  return (
    <ActionForm action={convertToProject} className="max-w-3xl space-y-5">
      <input type="hidden" name="id" value={requestId} />

      <Panel title="Client">
        {clients.length > 0 && (
          <fieldset className="mb-5 flex flex-wrap gap-x-6 gap-y-3">
            <legend className="sr-only">New or existing client</legend>
            {choice('new', 'New client')}
            {choice('existing', 'Existing client')}
          </fieldset>
        )}
        {mode === 'existing' ? (
          <Field
            name="clientId"
            label="Client"
            required
            hint={clientId === defaults.clientId ? defaults.clientHint : undefined}
            className="sm:max-w-md"
          >
            <Combobox name="clientId" options={clients} value={clientId} onChange={setClientId} placeholder="Search clients" />
          </Field>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="clientName" label="Name" required>
              <Input name="clientName" maxLength={160} defaultValue={defaults.clientName} />
            </Field>
            <Field name="clientCompany" label="Company">
              <Input name="clientCompany" maxLength={160} defaultValue={defaults.clientCompany} />
            </Field>
            <Field name="clientEmail" label="Email">
              <Input name="clientEmail" type="email" dir="ltr" maxLength={190} defaultValue={defaults.clientEmail} />
            </Field>
            <Field name="clientPhone" label="Phone">
              <Input name="clientPhone" type="tel" dir="ltr" maxLength={40} defaultValue={defaults.clientPhone} />
            </Field>
          </div>
        )}
      </Panel>

      <Panel title={project}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="projectName" label={`${project} name`} required className="sm:col-span-2">
            <Input name="projectName" maxLength={200} defaultValue={defaults.projectName} />
          </Field>
          {printing ? (
            <input type="hidden" name="type" value={defaults.type} />
          ) : (
            <Field name="type" label="Service" required>
              <Select name="type" options={servicesIn(area)} defaultValue={defaults.type} />
            </Field>
          )}
          <Field name="deadline" label="Deadline" hint={defaults.deadlineHint}>
            <Input name="deadline" type="datetime-local" dir="ltr" defaultValue={defaults.deadline} />
          </Field>
          {money && (
            <Field name="budget" label="Budget" hint="Only owners see this.">
              <MoneyInput name="budget" defaultValue={money.budget} defaultCurrency={money.currency} />
            </Field>
          )}
          <Field name="description" label="Description" hint="Copied from the request." className="sm:col-span-2">
            <Textarea name="description" rows={6} maxLength={8000} defaultValue={defaults.description} />
          </Field>
        </div>
      </Panel>

      {printing && <PrintFields values={defaults.print} />}

      <div className="flex justify-end gap-2">
        <Link href={requestHref} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{mode === 'existing' ? 'Create' : 'Create client and'} {project.toLowerCase()}</SubmitButton>
      </div>
    </ActionForm>
  );
}
