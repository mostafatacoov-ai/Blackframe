import type { Metadata } from 'next';
import { ActionForm, Field, Input, Select, SubmitButton, Textarea } from '@/components/admin/form';
import { SettingsHeader } from '@/components/admin/settings/SettingsHeader';
import { Panel } from '@/components/admin/ui';
import { CURRENCIES } from '@/lib/crm/constants';
import { today } from '@/lib/crm/dates';
import { requirePermission } from '@/server/auth/session';
import { getBusinessSettings } from '@/server/settings';
import { saveBusiness } from './actions';

export const metadata: Metadata = { title: 'Business' };

export default async function BusinessPage() {
  await requirePermission('settings');
  const business = await getBusinessSettings();

  return (
    <>
      <SettingsHeader active="business" isOwner />
      <ActionForm action={saveBusiness} label="Business details" className="max-w-3xl space-y-5">
        <Panel title="Business details" description="Shown on your invoices. A change also shows on the ones you already sent.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="name" label="Business name" required>
              <Input name="name" defaultValue={business.name} maxLength={160} />
            </Field>
            <Field name="taxNumber" label="Tax number">
              <Input name="taxNumber" defaultValue={business.taxNumber} maxLength={80} />
            </Field>
            <Field name="email" label="Email">
              <Input name="email" type="email" dir="ltr" defaultValue={business.email} maxLength={190} />
            </Field>
            <Field name="phone" label="Phone">
              <Input name="phone" type="tel" dir="ltr" defaultValue={business.phone} maxLength={40} />
            </Field>
            <Field name="address" label="Address" className="sm:col-span-2">
              <Textarea name="address" rows={3} defaultValue={business.address} maxLength={500} />
            </Field>
            <Field
              name="paymentDetails"
              label="How to pay"
              className="sm:col-span-2"
              hint="Bank account, InstaPay address or wallet number, as your clients should see it."
            >
              <Textarea name="paymentDetails" defaultValue={business.paymentDetails} maxLength={1000} />
            </Field>
          </div>
        </Panel>

        <Panel title="New invoices" description="What a new invoice starts with. Existing invoices don't change.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="currency" label="Usual currency" required hint="Also the default for new requests and clients.">
              <Select name="currency" options={CURRENCIES.map((c) => ({ value: c, label: c }))} defaultValue={business.currency} />
            </Field>
            <Field name="taxRate" label="Tax rate, %" hint="For example 14. Use 0 if you don't charge tax.">
              <Input name="taxRate" inputMode="decimal" dir="ltr" defaultValue={business.taxRate} />
            </Field>
            <Field
              name="invoicePrefix"
              label="Start of invoice numbers"
              required
              hint={`New numbers look like ${business.invoicePrefix}-${today().slice(0, 4)}-0001.`}
            >
              <Input name="invoicePrefix" dir="ltr" defaultValue={business.invoicePrefix} maxLength={10} className="uppercase" />
            </Field>
            <Field name="paymentDays" label="Days to pay" hint="Sets the due date of a new invoice.">
              <Input name="paymentDays" inputMode="numeric" dir="ltr" defaultValue={business.paymentDays} />
            </Field>
            <Field name="invoiceNotes" label="Notes on invoices" className="sm:col-span-2" hint="Terms or a thank-you line.">
              <Textarea name="invoiceNotes" defaultValue={business.invoiceNotes} maxLength={2000} />
            </Field>
          </div>
        </Panel>

        <div className="flex justify-end">
          <SubmitButton>Save</SubmitButton>
        </div>
      </ActionForm>
    </>
  );
}
