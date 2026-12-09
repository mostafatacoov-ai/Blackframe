import 'server-only';
import type en from './locales/en.json';
import type { Locale } from '@/config/site';

export type Dictionary = typeof en;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import('./locales/en.json').then((module) => module.default),
  ar: () => import('./locales/ar.json').then((module) => module.default),
};

export const getDictionary = async (locale: Locale): Promise<Dictionary> => {
  const load = dictionaries[locale] ?? dictionaries.en;
  return load();
};
