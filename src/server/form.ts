import 'server-only';
import { failure, type ActionState } from '@/lib/crm/action-state';
import { isCurrency, isOneOf, type Currency, type Option } from '@/lib/crm/constants';
import { fromLocalInput, isValidIsoDate, type IsoDate } from '@/lib/crm/dates';
import { normaliseDigits, parseMoney, parseScaled, toDecimal } from '@/lib/crm/money';
import { isEmail } from '@/lib/email';


interface TextOptions {
  required?: boolean;
  max?: number;
}

/**
 * Reads and checks form fields, collecting one error per field.
 *
 *   const f = readForm(formData);
 *   const name = f.text('name', 'Name', { required: true, max: 160 });
 *   if (f.invalid) return f.error();
 *
 * Empty optional fields come back as null, ready for the database.
 */
export function readForm(form: FormData) {
  const errors: Record<string, string> = {};
  const fail = (name: string, message: string) => {
    errors[name] ??= message;
    return null;
  };
  const raw = (name: string) => {
    const value = form.get(name);
    // Control characters have no place in any field; line breaks and tabs stay.
    return typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : '';
  };

  function text(name: string, label: string, options: TextOptions & { required: true }): string;
  function text(name: string, label: string, options?: TextOptions): string | null;
  function text(name: string, label: string, { required, max = 255 }: TextOptions = {}): string | null {
    const value = raw(name).replace(/\r\n/g, '\n');
    if (!value) {
      if (required) fail(name, `${label} is required.`);
      return required ? '' : null;
    }
    if (Array.from(value).length > max) fail(name, `${label} can have up to ${max} characters.`);
    return value;
  }

  return {
    text,
    raw,

    email(name: string, label: string, options: { required?: boolean } = {}): string | null {
      const value = text(name, label, { max: 190, required: options.required as true });
      if (value && !isEmail(value)) return fail(name, 'Enter a valid email address.');
      return value ? value.toLowerCase() : null;
    },

    phone(name: string, label: string, options: { required?: boolean } = {}): string | null {
      const value = text(name, label, { max: 40, required: options.required as true });
      if (!value) return null;
      const plain = normaliseDigits(value);
      if (!/^[+\d][\d\s().-]*$/.test(plain) || plain.replace(/\D/g, '').length < 6) {
        return fail(name, 'Enter a valid phone number.');
      }
      return plain;
    },

    /** Accepts http(s) links only; adds https:// when the scheme is missing. */
    url(name: string, label: string): string | null {
      const value = text(name, label, { max: 255 });
      if (!value) return null;
      const candidate = /^[a-z][a-z0-9+.-]*:/i.test(value) && !/^[^/]+:\d+(\/|$)/.test(value) ? value : `https://${value}`;
      try {
        const url = new URL(candidate);
        if ((url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.')) {
          if (url.href.length > 255) return fail(name, `${label} is too long.`);
          return url.href;
        }
      } catch {
        // Falls through to the error below.
      }
      return fail(name, 'Enter a valid web address.');
    },

    option<V extends string>(name: string, label: string, options: Option<V>[], fallback?: V): V {
      const value = raw(name);
      if (isOneOf(options, value)) return value;
      if (!value && fallback) return fallback;
      fail(name, `Choose a ${label.toLowerCase()}.`);
      return fallback ?? options[0].value;
    },

    currency(name = 'currency'): Currency {
      const value = raw(name);
      if (isCurrency(value)) return value;
      fail(name, 'Choose a currency.');
      return 'EGP';
    },

    /** Returns the DECIMAL string for the database. */
    money(name: string, label: string, options: { required?: boolean; min?: number } = {}): string | null {
      const value = raw(name);
      if (!value) return options.required ? fail(name, `${label} is required.`) : null;
      const cents = parseMoney(value);
      if (cents === null) return fail(name, 'Enter an amount such as 1500 or 1,500.50.');
      if (cents < (options.min ?? 0)) {
        return fail(name, options.min ? `${label} must be more than zero.` : `${label} can't be negative.`);
      }
      return toDecimal(cents);
    },

    /** Percentage between 0 and 100 with up to two decimals, in hundredths (14% -> 1400). */
    percent(name: string, label: string): number {
      const value = raw(name).replace(/%$/, '');
      if (!value) return 0;
      const bps = parseScaled(value, 2);
      if (bps === null || bps < 0 || bps > 10_000) {
        fail(name, `${label} must be between 0 and 100.`);
        return 0;
      }
      return bps;
    },

    date(name: string, label: string, options: { required?: boolean } = {}): IsoDate | null {
      const value = raw(name);
      if (!value) return options.required ? fail(name, `${label} is required.`) : null;
      return isValidIsoDate(value) ? value : fail(name, 'Enter a valid date.');
    },

    /** From an <input type="datetime-local">, read in the CRM's time zone. */
    dateTime(name: string, label: string, options: { required?: boolean } = {}): Date | null {
      const value = raw(name);
      if (!value) return options.required ? fail(name, `${label} is required.`) : null;
      return fromLocalInput(value) ?? fail(name, 'Enter a valid date and time.');
    },

    /** Positive database id, or null when left empty. Check that it exists before using it. */
    id(name: string, label: string, options: { required?: boolean } = {}): number | null {
      const value = raw(name);
      if (!value) return options.required ? fail(name, `Choose a ${label.toLowerCase()}.`) : null;
      return /^[1-9]\d{0,9}$/.test(value) ? Number(value) : fail(name, `Choose a ${label.toLowerCase()}.`);
    },

    int(name: string, label: string, { min, max, fallback }: { min: number; max: number; fallback: number }): number {
      const value = normaliseDigits(raw(name));
      if (!value) return fallback;
      const n = /^-?\d{1,9}$/.test(value) ? Number(value) : NaN;
      if (Number.isNaN(n) || n < min || n > max) {
        fail(name, `${label} must be between ${min} and ${max}.`);
        return fallback;
      }
      return n;
    },

    checkbox: (name: string): boolean => ['on', '1', 'true'].includes(raw(name)),

    /** Records an error found by the caller. */
    fail,

    get invalid() {
      return Object.keys(errors).length > 0;
    },

    error: (message = 'Check the highlighted fields.'): ActionState => failure(message, errors),
  };
}

/** Route and query string ids. Null when it isn't a positive whole number. */
export const parseId = (value: string | string[] | undefined): number | null =>
  typeof value === 'string' && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : null;
