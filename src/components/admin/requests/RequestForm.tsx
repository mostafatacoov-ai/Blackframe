import Link from '@/components/admin/Link';
import { AREAS, servicesIn, type Area } from '@/lib/crm/areas';
import { PRIORITIES, SERVICE_TYPES } from '@/lib/crm/constants';
import { REQUEST_PRINT_FIELDS } from '@/lib/crm/print';
import type { FormAction } from '@/lib/crm/action-state';
import type { Choice } from '@/server/lookups';
import type { RequestRow } from '@/server/requests';
import { ActionForm, Checkbox, Combobox, Field, Input, MoneyInput, Select, SubmitButton, Textarea } from '../form';
import { PRINT_PLACEHOLDERS } from '../projects/PrintFields';
import { Panel } from '../ui';
import { LANGUAGES, sourcesFor } from './options';

/**
 * Adds a request, or edits one when `request` is given. Status, follow-up and team member have
 * their own controls on the request's page, so the edit form leaves them out.
 */
export function RequestForm({
  area,
  action,
  request,
  answers = {},
  clients,
  users,
  currency,
  cancelHref,
}: {
  area: Area;
  action: FormAction;
  request?: RequestRow;
  /** The request's extra answers, by label. */
  answers?: Record<string, string>;
  clients: Choice[];
  users: Choice[];
  currency: string;
  cancelHref: string;
}) {
  const fixedClient = Boolean(request?.project_id);
  const printing = area === 'printing';

  return (
    <ActionForm action={action} className="max-w-3xl space-y-5">
      {request && <input type="hidden" name="id" value={request.id} />}
      {printing && !request && <input type="hidden" name="type" value="print3d" />}

      <Panel title="Who is asking" description="A phone number or an email address is enough.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="name" label="Name" required>
            <Input name="name" maxLength={160} defaultValue={request?.name} />
          </Field>
          <Field name="company" label="Company">
            <Input name="company" maxLength={160} defaultValue={request?.company ?? ''} />
          </Field>
          <Field name="phone" label="Phone" hint="With the country code, unless it's an Egyptian or Saudi mobile number.">
            <Input name="phone" type="tel" dir="ltr" maxLength={40} defaultValue={request?.phone ?? ''} />
          </Field>
          <Field name="email" label="Email">
            <Input name="email" type="email" dir="ltr" maxLength={190} defaultValue={request?.email ?? ''} />
          </Field>
          <Field name="locale" label="Language" hint="Used for the prepared WhatsApp and email replies.">
            <Select name="locale" options={LANGUAGES} placeholder="Not set (English)" defaultValue={request?.locale ?? ''} />
          </Field>
          {!fixedClient && (
            <Field name="clientId" label="Existing client" hint="Leave empty if they're new.">
              <Combobox
                name="clientId"
                options={clients}
                defaultValue={request?.client_id ? String(request.client_id) : ''}
                placeholder="Search clients"
              />
            </Field>
          )}
        </div>
      </Panel>

      <Panel title="What they need">
        <div className="grid gap-4 sm:grid-cols-2">
          {(request || !printing) && (
            <Field
              name="type"
              label="Service"
              required
              hint={
                request &&
                (printing ? 'Any other service moves it to the web and app requests.' : '3D printing moves it to the print requests.')
              }
            >
              <Select name="type" options={request ? SERVICE_TYPES : servicesIn(area)} defaultValue={request?.type ?? 'website'} />
            </Field>
          )}
          <Field name="source" label="Source" required>
            <Select name="source" options={sourcesFor(request?.source)} defaultValue={request?.source ?? 'whatsapp'} />
          </Field>
          <Field name="message" label="Message" className="sm:col-span-2">
            <Textarea name="message" rows={6} maxLength={5000} defaultValue={request?.message ?? ''} />
          </Field>
          {printing &&
            REQUEST_PRINT_FIELDS.map(({ name, label, max }) => (
              <Field key={name} name={name} label={label} className={name === 'print_file' ? 'sm:col-span-2' : undefined}>
                <Input name={name} maxLength={max} dir="auto" defaultValue={answers[label] ?? ''} placeholder={PRINT_PLACEHOLDERS[name]} />
              </Field>
            ))}
          <Field name="estimatedValue" label="Estimated value">
            <MoneyInput name="estimatedValue" defaultValue={request?.estimated_value} defaultCurrency={request?.currency ?? currency} />
          </Field>
          <Field name="priority" label="Priority">
            <Select name="priority" options={PRIORITIES} defaultValue={request?.priority ?? 'normal'} />
          </Field>
          {(!printing || request?.is_24h === 1) && (
            <Checkbox
              name="is24h"
              defaultChecked={request?.is_24h === 1}
              label="24-hour request"
              hint="Stays at the top of the list while it's open."
              className="sm:col-span-2"
            />
          )}
          {request?.status === 'lost' && (
            <Field name="lostReason" label="Why it was lost" className="sm:col-span-2">
              <Input name="lostReason" maxLength={255} defaultValue={request.lost_reason ?? ''} />
            </Field>
          )}
        </div>
      </Panel>

      {!request && (
        <Panel title="Next step">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="followUp" label="Follow up on" hint="Cairo time.">
              <Input name="followUp" type="datetime-local" dir="ltr" />
            </Field>
            <Field name="assignedTo" label="Assigned to">
              <Select name="assignedTo" options={users} placeholder="Nobody" />
            </Field>
          </div>
        </Panel>
      )}

      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{request ? 'Save changes' : `Add ${AREAS[area].request.toLowerCase()}`}</SubmitButton>
      </div>
    </ActionForm>
  );
}
