/**
 * Links that open the contact form with a choice already made.
 *
 * The address carries the choice (`?offer=24h#contact-form`), so it also works in a new tab, in a link
 * shared elsewhere and before the page's script has loaded. On the page itself the form is told directly.
 */

export type ContactPreset =
  | 'offer24'
  | 'print3d'
  | 'website'
  | 'ecommerce'
  | 'webapp'
  | 'mobile'
  | 'uiux'
  | 'other';

export const CONTACT_FORM_ID = 'contact-form';

const EVENT = 'contact-preset';

const QUERY: Record<ContactPreset, [name: string, value: string]> = {
  offer24: ['offer', '24h'],
  print3d: ['service', 'print3d'],
  website: ['service', 'website'],
  ecommerce: ['service', 'ecommerce'],
  webapp: ['service', 'webapp'],
  mobile: ['service', 'mobile'],
  uiux: ['service', 'uiux'],
  other: ['service', 'other'],
};

export const presetHref = (preset: ContactPreset) => `?${QUERY[preset].join('=')}#${CONTACT_FORM_ID}`;

export function presetFromSearch(search: string): ContactPreset | null {
  const params = new URLSearchParams(search);
  const presets = Object.keys(QUERY) as ContactPreset[];
  return presets.find((preset) => params.get(QUERY[preset][0]) === QUERY[preset][1]) ?? null;
}

/** Returns false when there is no form on the page to receive it. */
export const sendPreset = (preset: ContactPreset): boolean =>
  !window.dispatchEvent(new CustomEvent(EVENT, { detail: preset, cancelable: true }));

/** Calls back when a link on this page asks for a preset. Returns the function that stops listening. */
export function onPreset(callback: (preset: ContactPreset) => void): () => void {
  const listener = (event: Event) => {
    // Tells sendPreset() that the form got it.
    event.preventDefault();
    callback((event as CustomEvent<ContactPreset>).detail);
  };
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
