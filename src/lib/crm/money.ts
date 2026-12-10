import { CURRENCIES, type Currency } from './constants';

// Money is stored as DECIMAL(14,2) and handled in code as a whole number of
// cents (piastres, halalas...), so sums never pick up floating point errors.
// Amounts in different currencies are never added together.

export type Cents = number;

/** Largest amount a DECIMAL(14,2) column can hold. */
export const MAX_CENTS: Cents = 99_999_999_999_999;

const ARABIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

/** Turns Arabic-Indic digits and separators into the plain ones. */
export const normaliseDigits = (input: string) =>
  input
    // Invisible direction marks, which come along when a number is copied from an Arabic page or chat.
    .replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(ARABIC_DIGITS, (d) => {
      const code = d.charCodeAt(0);
      return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
    })
    .replace(/\u066B/g, '.')
    .replace(/\u066C/g, ',');

/**
 * Parses a plain decimal such as "1,250.50" into an integer scaled by 10^places.
 * Returns null when the text isn't a valid number or has too many decimals.
 */
export function parseScaled(input: string, places: number): number | null {
  const text = normaliseDigits(input).trim().replace(/\s/g, ' ');
  // Commas and spaces are accepted only between thousands, so "12,50" and "0,500" are errors and not 1250 and 500.
  const match = /^(-?)(\d+|[1-9]\d{0,2}(?:[, ]\d{3})+)(?:\.(\d*))?$/.exec(text);
  if (!match) return null;
  const fraction = match[3] ?? '';
  if (fraction.length > places && /[1-9]/.test(fraction.slice(places))) return null;
  const digits = match[2].replace(/[, ]/g, '') + fraction.slice(0, places).padEnd(places, '0');
  const value = Number(digits);
  if (!Number.isSafeInteger(value)) return null;
  return match[1] && value !== 0 ? -value : value;
}

/** Typed amounts: "1,250.50" -> 125050. Null when invalid, and for "1.500", which may be meant as fifteen hundred. */
export const parseMoney = (input: string): Cents | null => {
  if (/\.\d{3,}\s*$/.test(normaliseDigits(input))) return null;
  const cents = parseScaled(input, 2);
  return cents === null || Math.abs(cents) > MAX_CENTS ? null : cents;
};

/** Database DECIMAL string (or null) -> cents. */
export const toCents = (decimal: string | number | null | undefined): Cents => {
  if (decimal === null || decimal === undefined || decimal === '') return 0;
  const cents = parseScaled(String(decimal), 2);
  if (cents === null) throw new Error(`Not a money value: ${decimal}`);
  return cents;
};

/** Cents -> the "1250.50" form used for DECIMAL columns and inputs. */
export const toDecimal = (cents: Cents): string => {
  if (!Number.isSafeInteger(cents)) throw new Error(`Not a whole number of cents: ${cents}`);
  const abs = Math.abs(cents);
  return `${cents < 0 ? '-' : ''}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
};

/** numerator / denominator rounded half away from zero, without overflow. */
const divideRounded = (numerator: bigint, denominator: bigint): number => {
  const negative = numerator < BigInt(0);
  const abs = negative ? -numerator : numerator;
  const rounded = (abs * BigInt(2) + denominator) / (denominator * BigInt(2));
  return Number(negative ? -rounded : rounded);
};

/** quantity is in thousandths (1.5 -> 1500). */
export const lineTotal = (quantityMilli: number, unitPrice: Cents): Cents =>
  divideRounded(BigInt(quantityMilli) * BigInt(unitPrice), BigInt(1000));

/** rate is in hundredths of a percent (14% -> 1400). */
export const percentOf = (amount: Cents, rateBps: number): Cents =>
  divideRounded(BigInt(amount) * BigInt(rateBps), BigInt(10_000));

export interface InvoiceLineInput {
  quantityMilli: number;
  unitPrice: Cents;
}

export interface InvoiceTotals {
  lines: Cents[];
  subtotal: Cents;
  discount: Cents;
  tax: Cents;
  total: Cents;
}

/** The single place invoice arithmetic happens: subtotal, less discount, plus tax on what is left. */
export function invoiceTotals(items: InvoiceLineInput[], discount: Cents, taxRateBps: number): InvoiceTotals {
  const lines = items.map((i) => lineTotal(i.quantityMilli, i.unitPrice));
  const subtotal = lines.reduce((sum, n) => sum + n, 0);
  const applied = Math.min(Math.max(discount, 0), Math.max(subtotal, 0));
  const tax = percentOf(subtotal - applied, taxRateBps);
  return { lines, subtotal, discount: applied, tax, total: subtotal - applied + tax };
}

const formatters = new Map<string, Intl.NumberFormat>();

/** 125050, "EGP" -> "EGP 1,250.50". Whole amounts drop the decimals when `compact`. */
export function formatMoney(cents: Cents, currency: string, options: { compact?: boolean } = {}): string {
  const whole = options.compact && cents % 100 === 0;
  const key = whole ? 'whole' : 'full';
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    });
    formatters.set(key, formatter);
  }
  const sign = cents < 0 ? '-' : '';
  return `${sign}${currency}\u00A0${formatter.format(Math.abs(cents) / 100)}`;
}

/** Totals held separately per currency. */
export type MoneyByCurrency = Partial<Record<Currency, Cents>>;

export const addTo = (totals: MoneyByCurrency, currency: Currency, cents: Cents): MoneyByCurrency => {
  totals[currency] = (totals[currency] ?? 0) + cents;
  return totals;
};

/** Non-zero totals in the fixed currency order. */
export const moneyEntries = (totals: MoneyByCurrency): [Currency, Cents][] =>
  CURRENCIES.filter((c) => totals[c]).map((c) => [c, totals[c] as Cents]);
