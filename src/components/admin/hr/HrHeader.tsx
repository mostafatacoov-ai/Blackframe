import type { ReactNode } from 'react';
import { FilterTabs, PageHeader } from '../ui';

const TABS = [
  { key: 'employees', label: 'Employees', href: '/admin/hr' },
  { key: 'attendance', label: 'Attendance', href: '/admin/hr/attendance' },
  { key: 'leaves', label: 'Leaves', href: '/admin/hr/leaves' },
] as const;

export function HrHeader({
  active,
  actions,
  pendingLeaves,
  canSettings,
}: {
  active: (typeof TABS)[number]['key'];
  actions?: ReactNode;
  pendingLeaves?: number;
  canSettings?: boolean;
}) {
  const items = [
    ...TABS.map(({ key, label, href }) => ({
      label,
      href,
      active: key === active,
      count: key === 'leaves' && pendingLeaves ? pendingLeaves : undefined,
    })),
    ...(canSettings ? [{ label: 'Users & rules', href: '/admin/settings/team', active: false }] : []),
  ];

  return (
    <>
      <PageHeader
        title="HR"
        description="Manage employees, daily attendance, leave requests and CRM access."
        actions={actions}
      />
      <div className="mb-5">
        <FilterTabs label="HR sections" items={items} />
      </div>
    </>
  );
}
