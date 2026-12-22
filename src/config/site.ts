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
    facebook: 'https://www.facebook.com/people/Black-Frame/61594095658184/',
    instagram: 'https://www.instagram.com/blackframe.group.eg/',
    linkedin: 'https://www.linkedin.com/company/blackframe-group/',
    tiktok: 'https://www.tiktok.com/@black.frame.group',
    x: '',
    behance: '',
  },
} as const;

export type SocialKey = keyof typeof siteConfig.social;

/** The profiles that are actually set, in the order above. */
export const socialLinks = (Object.keys(siteConfig.social) as SocialKey[])
  .filter((key) => siteConfig.social[key])
  .map((key) => ({ key, href: siteConfig.social[key] }));

/** The "website in 24 hours" offer. Set `enabled` to false to take it off the site. */
export const offer24 = {
  enabled: true,
} as { enabled: boolean };

export const whatsappLink = (message?: string) =>
  siteConfig.whatsapp
    ? `https://wa.me/${siteConfig.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`
    : '';
