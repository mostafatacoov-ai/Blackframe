import { REQUEST_SOURCES, type Option, type RequestSource } from '@/lib/crm/constants';

/** Set by the website itself. People can keep these on a request but not pick them. */
const WEBSITE_SOURCES: RequestSource[] = ['website', 'offer24'];

/** Choices for the source field: the manual ones, plus the request's own when the website set it. */
export const sourcesFor = (current?: RequestSource): Option<RequestSource>[] =>
  REQUEST_SOURCES.filter((s) => s.value === current || !WEBSITE_SOURCES.includes(s.value));

/** What the client gets replies in. */
export const LANGUAGES = [
  { value: 'ar', label: 'Arabic' },
  { value: 'en', label: 'English' },
];
