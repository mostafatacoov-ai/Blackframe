import { formatDate, type IsoDate } from '@/lib/crm/dates';
import { formatMoney, type Cents } from '@/lib/crm/money';

/** The text that opens in WhatsApp next to an invoice. The person can still change it there. */
export function invoiceMessage(invoice: {
  number: string;
  clientName: string;
  businessName: string;
  currency: string;
  total: Cents;
  balance: Cents;
  dueDate: IsoDate | null;
  today: IsoDate;
}): string {
  const { number, clientName, businessName, currency, total, balance, dueDate } = invoice;
  const money = (cents: Cents) => formatMoney(cents, currency).replace('\u00A0', ' ');
  const lines = [`Hello ${clientName}, here is invoice ${number} from ${businessName}.`, '', `Total: ${money(total)}`];
  if (balance > 0) {
    lines.push(`Balance due: ${money(balance)}`);
    if (dueDate) lines.push(`${dueDate < invoice.today ? 'Was due on' : 'Due on'}: ${formatDate(dueDate)}`);
  } else {
    lines.push('Paid in full.');
  }
  return [...lines, '', 'Thank you.'].join('\n');
}
