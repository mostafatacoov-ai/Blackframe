import type { Dictionary } from '@/i18n/dictionaries';
import { whatsappLink } from '@/config/site';
import type { ContactFormData } from '@/types';

/** Longer links are cut or refused by some phones. */
const MAX_LINK = 1800;

const sizeInLink = (text: string) => encodeURIComponent(text).length;

/** Half an emoji, left by a cut, can't be put in a link. */
const clean = (text = '') => text.replace(/\p{Surrogate}/gu, '').trim();

/** Shortens a text to what it may take up in the link, where one Arabic letter counts for six characters. */
function fit(text: string, room: number): string {
  if (sizeInLink(text) <= room) return text;
  let left = room - sizeInLink('…');
  let end = 0;
  for (const char of text) {
    left -= sizeInLink(char);
    if (left < 0) break;
    end += char.length;
  }
  return end ? `${text.slice(0, end).trimEnd()}…` : '';
}

/**
 * Opens WhatsApp with the visitor's own answers written out, so that a request never depends on the form alone.
 * `sent` tells the team whether the same request is already in the system. Empty when WhatsApp is turned off.
 */
export function requestWhatsAppLink(request: ContactFormData, dict: Dictionary['contact'], sent: boolean): string {
  const text = dict.whatsapp_text;
  const print = request.projectType === 'print3d' ? request.print : undefined;
  const lines = [
    sent ? text.intro_sent : text.intro,
    `${text.name}: ${fit(clean(request.fullName), 260)}`,
    `${text.service}: ${request.offer24 ? dict.offer_title : dict.types[request.projectType]}`,
  ];
  const quantity = fit(clean(print?.quantity), 120);
  const size = fit(clean(print?.size), 260);
  if (quantity) lines.push(`${text.quantity}: ${quantity}`);
  if (size) lines.push(`${text.size}: ${size}`);

  const room = () => MAX_LINK - whatsappLink(lines.join('\n')).length;

  // Half a link to a file is of no use: all of it or nothing.
  const file = clean(print?.fileLink) && `${text.file}: ${clean(print?.fileLink)}`;
  if (file && sizeInLink(`\n${file}`) <= room()) lines.push(file);

  const details = fit(clean(request.projectOverview), room() - sizeInLink(`\n${text.details}: `));
  if (details) lines.push(`${text.details}: ${details}`);

  return whatsappLink(lines.join('\n'));
}
