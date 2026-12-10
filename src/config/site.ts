// Central place for business details used across the site.
// Update these values instead of editing components.

export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** For the `[lang]` part of an address. */
export const resolveLocale = (value: string): Locale => (isLocale(value) ? value : defaultLocale);

export const siteConfig = {
  name: 'Black Frame',
  url: 'https://blackframe.group',
  email: 'info@blackframe.group',
  phoneDisplay: '+20 10 133 20 864',
  phoneHref: 'tel:+201013320864',
  // Digits only, international format. Set to '' to hide every WhatsApp button.
  whatsapp: '201013320864',
  // Add real profile URLs to show them in the footer. Empty values are hidden.
  social: {
    linkedin: '',
    instagram: '',
    x: '',
    behance: '',
  },
} as const;

/** The "website in 24 hours" offer. Set `enabled` to false to take it off the site. */
export const offer24 = {
  enabled: true,
} as { enabled: boolean };

export const whatsappLink = (message?: string) =>
  siteConfig.whatsapp
    ? `https://wa.me/${siteConfig.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`
    : '';
