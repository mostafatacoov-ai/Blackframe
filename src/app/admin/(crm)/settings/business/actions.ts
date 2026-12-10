'use server';

import { revalidatePath } from 'next/cache';
import { success, type ActionState } from '@/lib/crm/action-state';
import { runAction } from '@/server/action';
import { requirePermission } from '@/server/auth/session';
import { readForm } from '@/server/form';
import { saveBusinessSettings, type BusinessSettings } from '@/server/settings';

/** Goes in front of every invoice number, so it starts and ends with a letter or digit. */
const PREFIX = /^[A-Z0-9](?:[A-Z0-9-]{0,8}[A-Z0-9])?$/;

export async function saveBusiness(_: ActionState | null, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    await requirePermission('settings');
    const f = readForm(formData);
    const values: BusinessSettings = {
      name: f.text('name', 'Business name', { required: true, max: 160 }),
      address: f.text('address', 'Address', { max: 500 }) ?? '',
      email: f.email('email', 'Email') ?? '',
      phone: f.phone('phone', 'Phone') ?? '',
      taxNumber: f.text('taxNumber', 'Tax number', { max: 80 }) ?? '',
      currency: f.currency(),
      // From hundredths of a percent: 1450 -> "14.5".
      taxRate: String(f.percent('taxRate', 'Tax rate') / 100),
      invoicePrefix: f.raw('invoicePrefix').toUpperCase(),
      paymentDays: f.int('paymentDays', 'Days to pay', { min: 0, max: 365, fallback: 14 }),
      paymentDetails: f.text('paymentDetails', 'How to pay', { max: 1000 }) ?? '',
      invoiceNotes: f.text('invoiceNotes', 'Notes', { max: 2000 }) ?? '',
    };
    if (!PREFIX.test(values.invoicePrefix)) {
      f.fail('invoicePrefix', 'Use 1 to 10 letters (A-Z) and digits, for example BF. Dashes are fine in between.');
    }
    if (f.invalid) return f.error();

    await saveBusinessSettings(values);
    revalidatePath('/admin', 'layout');
    return success('Business details saved.');
  });
}
