import {
  MAX_CENTS,
  formatMoney,
  invoiceTotals,
  lineTotal,
  normaliseDigits,
  parseMoney,
  parseScaled,
  type Cents,
  type InvoiceTotals,
} from '@/lib/crm/money';

// Turns what was typed into the invoice editor into amounts. The editor uses it for the live
// totals and the server action for what is stored, so the two can't come to different numbers.

export const MAX_LINES = 100;

const MAX_DESCRIPTION = 500;
/** Largest quantity a DECIMAL(12,3) column can hold, in thousandths. */
const MAX_QUANTITY = 999_999_999_999;

/** One line as typed. The key belongs to the row and stays with it when rows move, so errors do too. */
export interface LineText {
  key: string;
  description: string;
  quantity: string;
  price: string;
}

export interface InvoiceLine {
  description: string;
  /** In thousandths. */
  quantityMilli: number;
  unitPrice: Cents;
  amount: Cents;
}

export interface InvoiceFigures {
  /** The lines that were filled in. Only meaningful when there are no errors. */
  lines: InvoiceLine[];
  /** Amount per row key. Rows that are empty or can't be read are missing. */
  amounts: Map<string, Cents>;
  totals: InvoiceTotals;
  /** In hundredths of a percent. */
  taxRateBps: number;
  /** By field name: see lineField. */
  errors: Record<string, string>;
}

export const lineField = (key: string, part: 'description' | 'quantity' | 'price') => `line-${key}-${part}`;

/** Nothing was entered. New rows start with a quantity of 1, which doesn't count. */
const isEmptyLine = (line: LineText) =>
  !line.description.trim() && !line.price.trim() && ['', '1'].includes(normaliseDigits(line.quantity).trim());

export function readFigures(input: { lines: LineText[]; discount: string; taxRate: string }): InvoiceFigures {
  const errors: Record<string, string> = {};
  const amounts = new Map<string, Cents>();

  const filled = input.lines.filter((line) => !isEmptyLine(line));
  const lines = filled.map((line): InvoiceLine => {
    const fail = (part: 'description' | 'quantity' | 'price', message: string) => {
      errors[lineField(line.key, part)] = message;
    };

    const description = line.description.trim();
    if (!description) fail('description', 'Describe this line.');
    else if (Array.from(description).length > MAX_DESCRIPTION) {
      fail('description', `Use up to ${MAX_DESCRIPTION} characters.`);
    }

    const quantityMilli = parseScaled(line.quantity, 3);
    if (!line.quantity.trim()) fail('quantity', 'Enter a quantity.');
    else if (quantityMilli === null) fail('quantity', 'Enter a number such as 2 or 1.5.');
    else if (quantityMilli <= 0) fail('quantity', 'Must be more than zero.');
    else if (quantityMilli > MAX_QUANTITY) fail('quantity', 'This is too large.');

    const unitPrice = parseMoney(line.price);
    if (!line.price.trim()) fail('price', 'Enter a price, or 0 if it is free.');
    else if (unitPrice === null) fail('price', 'Enter an amount such as 1500 or 1,500.50.');
    else if (unitPrice < 0) fail('price', "Can't be negative. Use the discount instead.");

    if (errors[lineField(line.key, 'quantity')] || errors[lineField(line.key, 'price')]) {
      return { description, quantityMilli: 0, unitPrice: 0, amount: 0 };
    }
    const item = { quantityMilli: quantityMilli ?? 0, unitPrice: unitPrice ?? 0 };
    const amount = lineTotal(item.quantityMilli, item.unitPrice);
    if (amount > MAX_CENTS) {
      fail('price', 'The amount of this line is too large.');
      return { description, quantityMilli: 0, unitPrice: 0, amount: 0 };
    }
    amounts.set(line.key, amount);
    return { description, ...item, amount };
  });

  if (!filled.length) {
    const message = 'Add at least one line.';
    if (input.lines.length) errors[lineField(input.lines[0].key, 'description')] = message;
    else errors.items = message;
  } else if (filled.length > MAX_LINES) {
    errors.items = `An invoice can have up to ${MAX_LINES} lines.`;
  }
  const linesAreValid = Object.keys(errors).length === 0;

  let discount = 0;
  if (input.discount.trim()) {
    const cents = parseMoney(input.discount);
    if (cents === null) errors.discount = 'Enter an amount such as 1500 or 1,500.50.';
    else if (cents < 0) errors.discount = "Discount can't be negative.";
    else discount = cents;
  }

  let taxRateBps = 0;
  const rate = input.taxRate.trim().replace(/%$/, '');
  if (rate) {
    const bps = parseScaled(rate, 2);
    if (bps === null || bps < 0 || bps > 10_000) errors.tax_rate = 'Tax must be between 0 and 100.';
    else taxRateBps = bps;
  }

  const totals = invoiceTotals(lines, discount, taxRateBps);
  if (linesAreValid) {
    if (discount > totals.subtotal) errors.discount = 'The discount is more than the subtotal.';
    if (totals.subtotal > MAX_CENTS || totals.total > MAX_CENTS) errors.items = 'The total of this invoice is too large.';
  }

  return { lines, amounts, totals, taxRateBps, errors };
}

/** '1.500' -> '1.5' and '14.00' -> '14'. For DECIMAL columns shown to people. */
export const trimDecimal = (decimal: string) => (decimal.includes('.') ? decimal.replace(/\.?0+$/, '') : decimal);

/** An amount without its currency, for columns that name the currency once. */
export const plainAmount = (cents: Cents) => formatMoney(cents, '').replace('\u00A0', '');
