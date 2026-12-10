import 'server-only';
import type { Area } from '@/lib/crm/areas';
import { normaliseDigits } from '@/lib/crm/money';
import { clientCounts, listClients } from './clients';
import { invoiceCounts, listInvoices } from './invoices';
import { listProjects, projectCounts } from './projects';
import { countRequests, listRequests } from './requests';
import { listTasks, taskCounts } from './tasks';

// Uses the modules' own searches, so that "See all" always leads to the same matches.

export const MIN_SEARCH_LENGTH = 2;
const LIMIT = 8;
const FIRST_PAGE = { limit: LIMIT, offset: 0 };

/**
 * A phone number can be stored as 0100..., +20 100... or 0020 100..., and typed in any of these ways
 * too. They only share the last digits: eight of them, or a few more, because the modules ignore
 * zeros at the start. Null when the text isn't a whole phone number.
 */
function phoneEnding(q: string): string | null {
  const plain = normaliseDigits(q);
  const digits = plain.replace(/\D/g, '');
  if (!/^[+(\d][\d\s().-]*$/.test(plain) || digits.length < 9) return null;
  let start = digits.length - 8;
  while (start > 0 && digits[start] === '0') start--;
  return digits.slice(start);
}

/** 'p 12' and 'P-١٢' -> 'p12' and 'P-12', which the modules understand. Anything else stays as typed. */
const tidyReference = (q: string) => (/^[rp][\s-]*\d+$/i.test(normaliseDigits(q)) ? normaliseDigits(q).replace(/\s/g, '') : q);

/** `money` adds invoices: pass true for owners only. */
export async function searchEverything(q: string, options: { userId: number; money: boolean }) {
  const reference = tidyReference(q);
  const contact = phoneEnding(q) ?? reference;

  const requests = { q: contact, area: null, status: 'all', type: null, source: null, only24h: false } as const;
  const tasks = { q, who: 'all' } as const;
  const invoices = { q, currency: null, area: null };

  // Both areas in one list. Each has its own page to see all of them, so it needs its own total.
  const perArea = async (count: (area: Area) => Promise<{ all: number }>) => {
    const [web, printing] = await Promise.all([count('web'), count('printing')]);
    return { web: web.all, printing: printing.all };
  };

  const [requestRows, requestTotals, clientRows, clientTotals, projectRows, projectTotals, openTasks, doneTasks, taskTotals, bills] =
    await Promise.all([
      listRequests(requests, 1, LIMIT),
      perArea((area) => countRequests({ ...requests, area })),
      listClients({ q: contact, status: null }, FIRST_PAGE),
      clientCounts(contact),
      listProjects({ q: reference, status: 'all' }, { withMoney: false, page: FIRST_PAGE }),
      perArea((area) => projectCounts({ q: reference, area })),
      listTasks({ ...tasks, view: 'open' }, options.userId, LIMIT, 0),
      listTasks({ ...tasks, view: 'done' }, options.userId, LIMIT, 0),
      taskCounts({ ...tasks, view: 'open' }, options.userId, new Date()),
      options.money ? Promise.all([listInvoices({ ...invoices, status: null }, FIRST_PAGE), invoiceCounts(invoices)]) : null,
    ]);

  // Each `q` is what that module was asked, for the link to its own search.
  return {
    requests: { q: contact, rows: requestRows, totals: requestTotals },
    clients: { q: contact, rows: clientRows, total: clientTotals.all },
    projects: { q: reference, rows: projectRows, totals: projectTotals },
    tasks: { q, rows: [...openTasks, ...doneTasks].slice(0, LIMIT), open: taskTotals.open, done: taskTotals.done },
    invoices: bills && { q, rows: bills[0], total: bills[1].all },
  };
}
