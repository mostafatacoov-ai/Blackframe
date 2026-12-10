import Link from '@/components/admin/Link';
import { createClient, saveClient } from '@/app/admin/(crm)/clients/actions';
import { CLIENT_STATUSES, CURRENCIES, REQUEST_SOURCES, type Currency } from '@/lib/crm/constants';
import type { Client } from '@/server/clients';
import { ActionForm, Field, Input, Select, SubmitButton, Textarea } from '../form';
import { Panel } from '../ui';
import { DuplicateWarning } from './DuplicateWarning';

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }));

/** Leave out `client` for a new one. */
export function ClientForm({ client, defaultCurrency }: { client?: Client; defaultCurrency: Currency }) {
  return (
    <ActionForm action={client ? saveClient : createClient} className="max-w-3xl space-y-5">
      {client && <input type="hidden" name="id" value={client.id} />}

      <Panel title="Client">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="name" label="Name" required>
            <Input name="name" defaultValue={client?.name} maxLength={160} />
          </Field>
          <Field name="company" label="Company">
            <Input name="company" defaultValue={client?.company ?? ''} maxLength={160} />
          </Field>
          <Field name="status" label="Status">
            <Select name="status" options={CLIENT_STATUSES} defaultValue={client?.status ?? 'active'} />
          </Field>
          <Field name="source" label="How they found us">
            <Select name="source" options={REQUEST_SOURCES} placeholder="Not known" defaultValue={client?.source ?? ''} />
          </Field>
        </div>
      </Panel>

      <Panel title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="phone" label="Phone" hint="Egyptian mobiles work as they are. Others need the country code, such as +971.">
            <Input name="phone" type="tel" dir="ltr" defaultValue={client?.phone ?? ''} maxLength={40} />
          </Field>
          <Field name="email" label="Email">
            <Input name="email" type="email" dir="ltr" defaultValue={client?.email ?? ''} maxLength={190} />
          </Field>
          <Field name="website" label="Website" className="sm:col-span-2">
            <Input
              name="website"
              inputMode="url"
              dir="ltr"
              defaultValue={client?.website ?? ''}
              placeholder="example.com"
              maxLength={255}
            />
          </Field>
        </div>
      </Panel>

      <Panel title="Address and billing">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="address" label="Address" className="sm:col-span-2">
            <Textarea name="address" rows={2} defaultValue={client?.address ?? ''} maxLength={500} className="!min-h-[4.5rem]" />
          </Field>
          <Field name="city" label="City">
            <Input name="city" defaultValue={client?.city ?? ''} maxLength={120} />
          </Field>
          <Field name="country" label="Country">
            <Input name="country" defaultValue={client?.country ?? ''} maxLength={120} />
          </Field>
          <Field name="tax_number" label="Tax number">
            <Input name="tax_number" defaultValue={client?.tax_number ?? ''} maxLength={80} />
          </Field>
          <Field name="currency" label="Currency" hint="The starting point for new projects and invoices.">
            <Select name="currency" options={CURRENCY_OPTIONS} defaultValue={client?.currency ?? defaultCurrency} />
          </Field>
        </div>
      </Panel>

      <Panel title="Notes">
        <Field name="notes" label="Anything worth remembering">
          <Textarea name="notes" defaultValue={client?.notes ?? ''} />
        </Field>
      </Panel>

      <DuplicateWarning confirmLabel={client ? "It's a different client. Save anyway." : "It's a different client. Create anyway."} />

      <div className="flex justify-end gap-2">
        <Link href={client ? `/admin/clients/${client.id}` : '/admin/clients'} className="crm-btn-ghost">
          Cancel
        </Link>
        <SubmitButton>{client ? 'Save changes' : 'Add client'}</SubmitButton>
      </div>
    </ActionForm>
  );
}
