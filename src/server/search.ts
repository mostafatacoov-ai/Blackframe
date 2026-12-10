import 'server-only';
import type { Area } from '@/lib/crm/areas';
import { normaliseDigits } from '@/lib/crm/money';
import type { Permissions } from '@/lib/crm/permissions';
import { clientCounts, listClients } from './clients';
import { employeeCounts, listEmployees } from './hr';
import { invoiceCounts, listInvoices } from './invoices';
import { listProjects, projectCounts } from './projects';
import { countRequests, listRequests } from './requests';
import { listTasks, taskCounts } from './tasks';

// Uses the modules' own searches, so that "See all" always leads to the same matches.

export const MIN_SEARCH_LENGTH = 2;
const LIMIT = 8;
const FIRST_PAGE = { limit: LIMIT, offset: 0 };

function phoneEnding(q: string): string | null {
  const plain = normaliseDigits(q);
  const digits = plain.replace(/\D/g, '');
  if (!/^[+(\d][\d\s().-]*$/.test(plain) || digits.length < 9) return null;
  let start = digits.length - 8;
  while (start > 0 && digits[start] === '0') start--;
  return digits.slice(start);
}

const tidyReference = (q: string) => (/^[rp][\s-]*\d+$/i.test(normaliseDigits(q)) ? normaliseDigits(q).replace(/\s/g, '') : q);

export async function searchEverything(q: string, options: { userId: number; permissions: Permissions }) {
  const { permissions: p } = options;
  const reference = tidyReference(q);
  const contact = phoneEnding(q) ?? reference;

  const canAnyArea = p.web || p.printing;
  const areaOnly: Area | null = p.web && !p.printing ? 'web' : !p.web && p.printing ? 'printing' : null;
  const requests = { q: contact, area: areaOnly, status: 'all', type: null, source: null, only24h: false } as const;
  const tasks = { q, who: 'all' } as const;
  const invoices = { q, currency: null, area: null };

  const perArea = async (count: (area: Area) => Promise<{ all: number }>) => {
    const [web, printing] = await Promise.all([
      p.web ? count('web') : { all: 0 },
      p.printing ? count('printing') : { all: 0 },
    ]);
    return { web: web.all, printing: printing.all };
  };

  const [
    requestRows,
    requestTotals,
    clientRows,
    clientTotals,
    projectRows,
    projectTotals,
    openTasks,
    doneTasks,
    taskTotals,
    bills,
    empData,
  ] = await Promise.all([
    canAnyArea ? listRequests(requests, 1, LIMIT) : [],
    canAnyArea ? perArea((area) => countRequests({ ...requests, area })) : { web: 0, printing: 0 },
    p.clients ? listClients({ q: contact, status: null }, FIRST_PAGE) : [],
    p.clients ? clientCounts(contact) : { all: 0 },
    canAnyArea ? listProjects({ q: reference, area: areaOnly, status: 'all' }, { withMoney: false, page: FIRST_PAGE }) : [],
    canAnyArea ? perArea((area) => projectCounts({ q: reference, area })) : { web: 0, printing: 0 },
    p.tasks ? listTasks({ ...tasks, view: 'open' }, options.userId, LIMIT, 0) : [],
    p.tasks ? listTasks({ ...tasks, view: 'done' }, options.userId, LIMIT, 0) : [],
    p.tasks ? taskCounts({ ...tasks, view: 'open' }, options.userId, new Date()) : { open: 0, done: 0 },
    p.finance ? Promise.all([listInvoices({ ...invoices, status: null }, FIRST_PAGE), invoiceCounts(invoices)]) : null,
    p.hr
      ? Promise.all([listEmployees({ q, status: null, department: null }, FIRST_PAGE), employeeCounts(q)])
      : null,
  ]);

  return {
    requests: { q: contact, rows: requestRows, totals: requestTotals },
    clients: { q: contact, rows: clientRows, total: clientTotals.all },
    projects: { q: reference, rows: projectRows, totals: projectTotals },
    tasks: { q, rows: [...openTasks, ...doneTasks].slice(0, LIMIT), open: taskTotals.open, done: taskTotals.done },
    invoices: bills && { q, rows: bills[0], total: bills[1].all },
    employees: empData && { q, rows: empData[0], total: empData[1].all },
  };
}
