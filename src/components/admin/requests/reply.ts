import { requestRef, type ServiceType } from '@/lib/crm/constants';

// First words to a client, in the language they used on the website.

interface Recipient {
  id: number;
  name: string;
  type: ServiceType;
  is_24h: number;
  locale: string | null;
}

const SERVICE_EN: Record<ServiceType, string> = {
  website: 'a website',
  ecommerce: 'an online store',
  webapp: 'a web application',
  mobile: 'a mobile app',
  uiux: 'UI/UX design',
  print3d: '3D printing',
  other: 'your project',
};

const SERVICE_AR: Record<ServiceType, string> = {
  website: 'موقع إلكتروني',
  ecommerce: 'متجر إلكتروني',
  webapp: 'تطبيق ويب',
  mobile: 'تطبيق جوال',
  uiux: 'تصميم واجهات المستخدم',
  print3d: 'الطباعة ثلاثية الأبعاد',
  other: 'مشروعك',
};

export function whatsappGreeting({ name, type, is_24h, locale }: Recipient): string {
  if (locale === 'ar') {
    const service = `${SERVICE_AR[type] ?? SERVICE_AR.other}${is_24h ? ' خلال 24 ساعة' : ''}`;
    return `مرحبًا ${name}، معك فريق بلاك فريم. شكرًا لتواصلك معنا بخصوص ${service}. متى يناسبك أن نتحدث عن التفاصيل؟`;
  }
  const service = `${SERVICE_EN[type] ?? SERVICE_EN.other}${is_24h ? ' in 24 hours' : ''}`;
  return `Hello ${name}, this is Black Frame. Thank you for contacting us about ${service}. When is a good time to talk about the details?`;
}

export function mailtoUrl(email: string, { id, type, locale }: Recipient): string {
  const subject =
    locale === 'ar'
      ? `بلاك فريم: بخصوص ${SERVICE_AR[type] ?? SERVICE_AR.other} (${requestRef(id)})`
      : `Black Frame: about ${SERVICE_EN[type] ?? SERVICE_EN.other} (${requestRef(id)})`;
  // Encoded, so that an address can't add recipients or headers of its own.
  return `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(subject)}`;
}
