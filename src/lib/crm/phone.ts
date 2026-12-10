import { normaliseDigits } from './money';

/** "+20 (0)100...": the zero is only dialled inside the country. */
const withoutTrunkZero = (digits: string) => digits.replace(/^(20|966)0(?=\d{8,}$)/, '$1');

/**
 * Digits for a wa.me link, or null when the number can't be completed.
 * Egyptian mobile numbers typed locally (010..., 011..., 012..., 015...) get their country
 * code, and so do Saudi ones (05XXXXXXXX).
 */
export function internationalDigits(input: string): string | null {
  const text = normaliseDigits(input).trim();
  const digits = text.replace(/\D/g, '');
  if (text.startsWith('+')) return digits.length >= 8 && digits.length <= 15 ? withoutTrunkZero(digits) : null;
  if (digits.startsWith('00')) return digits.length >= 10 && digits.length <= 17 ? withoutTrunkZero(digits.slice(2)) : null;
  if (/^01[0125]\d{8}$/.test(digits)) return `20${digits.slice(1)}`;
  if (/^05\d{8}$/.test(digits)) return `966${digits.slice(1)}`;
  if (digits.startsWith('0')) return null;
  return digits.length >= 10 && digits.length <= 15 ? withoutTrunkZero(digits) : null;
}

/**
 * What to look for among the digits of stored numbers, which are kept as typed: "+20 100 123 4567",
 * "0020100..." and "0100 123 4567" all have to find each other. Null when the text is not a phone number.
 */
export function phoneSearchDigits(query: string): string | null {
  const plain = normaliseDigits(query).trim();
  if (!/^[+\d(][\d\s().-]*$/.test(plain)) return null;
  const digits = (internationalDigits(plain) ?? plain.replace(/\D/g, ''))
    .replace(/^(?:20|966)(?=\d{8,}$)/, '')
    .replace(/^0+/, '');
  return digits.length >= 4 ? digits : null;
}

export const whatsappUrl = (phone: string | null | undefined, text?: string): string | null => {
  const digits = phone ? internationalDigits(phone) : null;
  return digits ? `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null;
};

export const telUrl = (phone: string): string => `tel:${normaliseDigits(phone).replace(/[^\d+]/g, '')}`;
