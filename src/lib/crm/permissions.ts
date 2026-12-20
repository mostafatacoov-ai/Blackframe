import type { UserRole } from './constants';

export const PERMISSION_KEYS = ['web', 'printing', 'clients', 'tasks', 'finance', 'hr', 'settings'] as const;
export type PermissionKey = (typeof PERMISSION_KEYS)[number];
export type Permissions = Record<PermissionKey, boolean>;

export interface PermissionMeta {
  key: PermissionKey;
  label: string;
  description: string;
}

export const PERMISSION_LIST: PermissionMeta[] = [
  { key: 'web', label: 'Web & apps', description: 'View and manage website & app requests and projects.' },
  { key: 'printing', label: '3D printing', description: 'View and manage 3D printing requests and print orders.' },
  { key: 'clients', label: 'Clients', description: 'View, create and update client profiles.' },
  { key: 'tasks', label: 'Tasks', description: 'View, create and update tasks across the team.' },
  { key: 'finance', label: 'Finance', description: 'Access invoices, payments, expenses, reports and project budgets.' },
  { key: 'hr', label: 'HR & employees', description: 'Manage employee profiles, attendance logs and leave requests.' },
  { key: 'settings', label: 'Settings & users', description: 'Manage business settings, alerts and non-admin user accounts.' },
];

export const ALL_PERMISSIONS: Permissions = {
  web: true,
  printing: true,
  clients: true,
  tasks: true,
  finance: true,
  hr: true,
  settings: true,
};

/** Default rule presets applied when selecting a role or when a user has no custom permissions stored. */
export const ROLE_PRESETS: Record<UserRole, Permissions> = {
  owner: { ...ALL_PERMISSIONS },
  manager: { web: true, printing: true, clients: true, tasks: true, finance: false, hr: true, settings: false },
  hr: { web: false, printing: false, clients: false, tasks: true, finance: false, hr: true, settings: false },
  sales: { web: true, printing: true, clients: true, tasks: true, finance: false, hr: false, settings: false },
  finance: { web: false, printing: false, clients: true, tasks: false, finance: true, hr: false, settings: false },
  staff: { web: true, printing: true, clients: true, tasks: true, finance: false, hr: false, settings: false },
};

export function resolvePermissions(role: UserRole, raw: string | null | undefined): Permissions {
  if (role === 'owner') return { ...ALL_PERMISSIONS };
  const base = ROLE_PRESETS[role] ?? ROLE_PRESETS.staff;
  if (!raw) return { ...base };
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return { ...base };
    const result = { ...base };
    for (const key of PERMISSION_KEYS) {
      if (typeof parsed[key] === 'boolean') result[key] = parsed[key];
    }
    return result;
  } catch {
    return { ...base };
  }
}

export function serializePermissions(role: UserRole, perms: Permissions): string | null {
  if (role === 'owner') return null;
  const clean = {} as Permissions;
  for (const key of PERMISSION_KEYS) clean[key] = Boolean(perms[key]);
  return JSON.stringify(clean);
}

export const isAdmin = (user: { role: UserRole }) => user.role === 'owner';

export const hasPermission = (user: { role: UserRole; permissions: Permissions }, key: PermissionKey): boolean =>
  user.role === 'owner' || Boolean(user.permissions[key]);

/** True if every permission enabled in `target` is also held by `actor` (Admins always pass). */
export const isPermissionSubset = (
  actor: { role: UserRole; permissions: Permissions },
  target: Permissions
): boolean => actor.role === 'owner' || PERMISSION_KEYS.every((key) => !target[key] || Boolean(actor.permissions[key]));

export const enabledPermissions = (role: UserRole, permissions: Permissions): PermissionMeta[] =>
  role === 'owner' ? PERMISSION_LIST : PERMISSION_LIST.filter((p) => permissions[p.key]);
