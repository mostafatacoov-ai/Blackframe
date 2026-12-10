import type { Dictionary } from '@/i18n/dictionaries';
import { offer24, type Locale } from '@/config/site';
import { projects } from '@/data/projects';

export interface Question {
  q: string;
  a: string;
}

/** The questions on the home page. The one about the 24-hour offer goes when the offer does. */
export function homeQuestions(lang: Locale, dict: Dictionary): Question[] {
  const all = projects.map((project) => project.name);
  // Arabic attaches its "and" to the next word, which looks wrong in front of a Latin name.
  const names = lang === 'ar' ? all.join('، ') : new Intl.ListFormat(lang).format(all);
  return dict.faq.items
    .filter((item) => item.id !== 'offer24' || offer24.enabled)
    .map(({ q, a }) => ({ q, a: a.replace('{projects}', names) }));
}
