import { Mail, MessageCircle, Phone } from 'lucide-react';
import { telUrl, whatsappUrl } from '@/lib/crm/phone';

/** The part before the @ may contain ? or &, which would otherwise add their own headers to the message. */
export const mailtoUrl = (email: string) => `mailto:${email.split('@').map(encodeURIComponent).join('@')}`;

/** WhatsApp, call and email buttons for the details a client has. */
export function ContactActions({ phone, email }: { phone: string | null; email: string | null }) {
  const whatsapp = whatsappUrl(phone);
  return (
    <>
      {whatsapp && (
        <a href={whatsapp} target="_blank" rel="noreferrer noopener" className="crm-btn-whatsapp">
          <MessageCircle aria-hidden className="h-4 w-4" />
          WhatsApp
        </a>
      )}
      {phone && (
        <a href={telUrl(phone)} className="crm-btn-secondary">
          <Phone aria-hidden className="h-4 w-4" />
          Call
        </a>
      )}
      {email && (
        <a href={mailtoUrl(email)} className="crm-btn-secondary">
          <Mail aria-hidden className="h-4 w-4" />
          Email
        </a>
      )}
    </>
  );
}
