// The __Host- prefix makes browsers refuse the cookie unless it is secure and set by this exact host.
export const SESSION_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-bf_crm' : 'bf_crm';

/** Remembers that someone signed in from this browser before. It never signs anyone in. */
export const KNOWN_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-bf_known' : 'bf_known';

/** Set by the proxy on CRM pages, so that signing in again leads back to the same page. */
export const PATH_HEADER = 'x-crm-path';
