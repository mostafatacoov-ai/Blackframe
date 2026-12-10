import { PRINT_STATUSES, PROJECT_STATUSES, SERVICE_TYPES, type Option, type ProjectStatus, type ServiceType } from './constants';

// Web and app work and 3D printing are run apart: each has its own requests, pipeline and orders.
// Clients, tasks and finance are shared. The area follows from the service, so it isn't stored.

export type Area = 'web' | 'printing';

/** Names as they start a sentence or a title. */
export const AREAS = {
  web: { label: 'Web and apps', request: 'Request', requests: 'Requests', project: 'Project', projects: 'Projects' },
  printing: {
    label: '3D printing',
    request: 'Print request',
    requests: 'Print requests',
    project: 'Print order',
    projects: 'Print orders',
  },
} as const satisfies Record<Area, object>;

export const isArea = (value: unknown): value is Area => typeof value === 'string' && Object.hasOwn(AREAS, value);

export const areaOf = (type: ServiceType): Area => (type === 'print3d' ? 'printing' : 'web');

export const servicesIn = (area: Area): Option<ServiceType>[] => SERVICE_TYPES.filter((s) => areaOf(s.value) === area);

/** The stages of a project or a print order, in order. */
export const statusesIn = (area: Area): Option<ProjectStatus>[] => (area === 'printing' ? PRINT_STATUSES : PROJECT_STATUSES);

/** Money belongs to the area of its project. A payment or an expense can also stand on its own. */
export type MoneyArea = Area | 'none';
export const MONEY_AREAS: Option<MoneyArea>[] = [
  { value: 'web', label: AREAS.web.label, tone: 'info' },
  { value: 'printing', label: AREAS.printing.label, tone: 'accent' },
  { value: 'none', label: 'Not linked to a project', tone: 'neutral' },
];

interface Typed {
  id: number;
  type: ServiceType;
}

export const requestHref = ({ id, type }: Typed) => `/admin/${areaOf(type)}/requests/${id}`;
export const projectHref = ({ id, type }: Typed) => `/admin/${areaOf(type)}/projects/${id}`;
