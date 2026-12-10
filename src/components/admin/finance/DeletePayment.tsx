import { Trash2 } from 'lucide-react';
import { deletePayment } from '@/app/admin/(crm)/finance/payments/actions';
import { ActionButton } from '../form';

/** `amount` and `date` as shown to people. */
export function DeletePayment({ id, amount, date }: { id: number; amount: string; date: string }) {
  return (
    <ActionButton
      action={deletePayment}
      fields={{ id }}
      variant="icon"
      aria-label={`Delete payment of ${amount} from ${date}`}
      title="Delete"
      confirm={{
        title: 'Delete this payment?',
        body: `${amount}, received on ${date}. It no longer counts as income, and an invoice it was for is owed again. To correct a payment, delete it and record it again.`,
        confirmLabel: 'Delete payment',
        danger: true,
      }}
    >
      <Trash2 aria-hidden className="h-4 w-4" />
    </ActionButton>
  );
}
