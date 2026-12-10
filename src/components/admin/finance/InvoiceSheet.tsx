import type { ReactNode } from 'react';
import { formatDate } from '@/lib/crm/dates';
import { formatMoney, toCents } from '@/lib/crm/money';
import type { Invoice, InvoiceItem } from '@/server/invoices';
import type { BusinessSettings } from '@/server/settings';
import { plainAmount, trimDecimal } from './invoice-figures';

// Only the sheet prints: the rest of the page is marked crm-no-print, and the padding of the shell is
// taken away here. The page margin is 0 because browsers print the page's address in it, so the sheet
// brings its own margin and repeats it on every page. The rules are part of the sheet, not of a
// stylesheet, so they don't stay behind when someone moves on and prints another screen.
const PRINT_CSS = `
@page { size: A4; margin: 0; }
@media print {
  body { min-height: 0 !important; }
  #main, div:has(> #main) { max-width: none !important; margin: 0 !important; padding: 0 !important; }
  .invoice-sheet {
    border: 0 !important;
    border-radius: 0 !important;
    padding: 14mm !important;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }
  .invoice-sheet tr, .invoice-sheet .keep { break-inside: avoid; }
}`;

/** The invoice as the client sees it. */
export function InvoiceSheet({
  invoice,
  items,
  business,
}: {
  invoice: Invoice;
  items: InvoiceItem[];
  business: BusinessSettings;
}) {
  const { currency } = invoice;
  const money = (decimal: string) => formatMoney(toCents(decimal), currency);
  const discount = toCents(invoice.discount);
  const tax = toCents(invoice.tax);
  const total = toCents(invoice.total);
  const paid = toCents(invoice.paid);
  const stamp = { draft: 'Draft', void: 'Void', sent: null }[invoice.state];
  const place = [invoice.client_city, invoice.client_country].filter(Boolean).join(', ');

  return (
    <article
      aria-label={`Invoice ${invoice.number}`}
      className="invoice-sheet rounded-xl border border-white/10 bg-white p-5 text-[13px] leading-relaxed text-zinc-800 [color-scheme:light] sm:p-10"
    >
      <style>{PRINT_CSS}</style>

      <header className="flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
        <div className="min-w-0 max-w-sm">
          <Text className="font-display text-xl font-semibold text-zinc-950">{business.name}</Text>
          <Text className="mt-1 whitespace-pre-line">{business.address}</Text>
          <Text>{business.email}</Text>
          {business.phone && <p dir="ltr">{business.phone}</p>}
          {business.taxNumber && (
            <p>
              Tax number: <bdi>{business.taxNumber}</bdi>
            </p>
          )}
        </div>
        <div className="sm:text-right print:text-right">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-zinc-950">Invoice</h2>
          <p className="mt-1 text-sm font-medium tabular-nums text-zinc-950">{invoice.number}</p>
          {stamp && (
            <p className="mt-3 inline-block rounded border-2 border-red-700 px-3 py-0.5 text-lg font-bold text-red-700">{stamp}</p>
          )}
        </div>
      </header>

      <div className="keep mt-8 flex flex-wrap justify-between gap-x-10 gap-y-6 border-t border-zinc-300 pt-6">
        <section className="min-w-0 max-w-sm">
          <h3 className="text-xs font-medium text-zinc-600">Bill to</h3>
          <Text className="mt-1 text-sm font-semibold text-zinc-950">{invoice.client_company ?? invoice.client_name}</Text>
          {invoice.client_company && <Text>{invoice.client_name}</Text>}
          <Text className="whitespace-pre-line">{invoice.client_address}</Text>
          <Text>{place}</Text>
          <Text className="break-all">{invoice.client_email}</Text>
          {invoice.client_phone && <p dir="ltr">{invoice.client_phone}</p>}
          {invoice.client_tax_number && (
            <p>
              Tax number: <bdi>{invoice.client_tax_number}</bdi>
            </p>
          )}
        </section>
        <dl className="grid min-w-0 max-w-xs grid-cols-[auto_minmax(0,1fr)] content-start gap-x-6 gap-y-1">
          <Row label="Issue date">{formatDate(invoice.issue_date)}</Row>
          {invoice.due_date && <Row label="Due date">{formatDate(invoice.due_date)}</Row>}
          {invoice.project_name && (
            <Row label="Project">
              <bdi>{invoice.project_name}</bdi>
            </Row>
          )}
        </dl>
      </div>

      <table className="mt-8 w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-zinc-900 text-xs text-zinc-600">
            <th scope="col" className="py-2 pr-4 text-left font-medium">
              Description
            </th>
            <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell print:table-cell">
              Quantity
            </th>
            <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell print:table-cell">
              Unit price
            </th>
            <th scope="col" className="whitespace-nowrap py-2 pl-2 text-right font-medium">
              Amount ({currency})
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-zinc-200 align-top">
              <td className="py-2.5 pr-4 text-zinc-950">
                <Text className="whitespace-pre-line break-words">{item.description}</Text>
                <span className="mt-0.5 block tabular-nums text-zinc-600 sm:hidden print:hidden">
                  {trimDecimal(item.quantity)} × {plainAmount(toCents(item.unit_price))}
                </span>
              </td>
              <td className="hidden whitespace-nowrap px-2 py-2.5 text-right tabular-nums sm:table-cell print:table-cell">
                {trimDecimal(item.quantity)}
              </td>
              <td className="hidden whitespace-nowrap px-2 py-2.5 text-right tabular-nums sm:table-cell print:table-cell">
                {plainAmount(toCents(item.unit_price))}
              </td>
              <td className="whitespace-nowrap py-2.5 pl-2 text-right tabular-nums text-zinc-950">
                {plainAmount(toCents(item.amount))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="keep ml-auto mt-4 max-w-xs space-y-1.5 tabular-nums">
        {(discount > 0 || tax > 0) && <Amount label="Subtotal">{money(invoice.subtotal)}</Amount>}
        {discount > 0 && <Amount label="Discount">{formatMoney(-discount, currency)}</Amount>}
        {tax > 0 && <Amount label={`Tax (${trimDecimal(invoice.tax_rate)}%)`}>{money(invoice.tax)}</Amount>}
        <Amount label="Total" strong>
          {money(invoice.total)}
        </Amount>
        {invoice.state === 'sent' && (
          <>
            {paid > 0 && <Amount label="Paid">{formatMoney(-paid, currency)}</Amount>}
            <Amount label="Balance due" strong>
              {formatMoney(Math.max(total - paid, 0), currency)}
            </Amount>
          </>
        )}
      </dl>

      {invoice.state !== 'void' && <Block title="Payment details">{business.paymentDetails}</Block>}
      <Block title="Notes">{invoice.notes}</Block>
    </article>
  );
}

/** Text typed by people. Arabic reads right to left, but stays in line with what is above and below it. */
function Text({ className = '', children }: { className?: string; children: string | null }) {
  return children ? (
    <p dir="auto" className={`text-left ${className}`}>
      {children}
    </p>
  ) : null;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-zinc-600">{label}</dt>
      <dd className="min-w-0 break-words text-zinc-950">{children}</dd>
    </>
  );
}

function Amount({ label, strong, children }: { label: string; strong?: boolean; children: ReactNode }) {
  return (
    <div className={`flex justify-between gap-6 ${strong ? 'border-t border-zinc-300 pt-1.5 text-sm font-semibold text-zinc-950' : ''}`}>
      <dt>{label}</dt>
      <dd className="whitespace-nowrap">{children}</dd>
    </div>
  );
}

function Block({ title, children }: { title: string; children: string | null }) {
  return children ? (
    <section className="keep mt-8">
      <h3 className="text-xs font-medium text-zinc-600">{title}</h3>
      <p dir="auto" className="mt-1 whitespace-pre-line break-words text-start">
        {children}
      </p>
    </section>
  ) : null;
}
