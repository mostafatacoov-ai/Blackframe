import { FilterTabs, PageHeader } from '../ui';

const TABS = [
  { key: 'account', label: 'My account', href: '/admin/settings' },
  { key: 'team', label: 'Team', href: '/admin/settings/team' },
  { key: 'business', label: 'Business', href: '/admin/settings/business' },
  { key: 'whatsapp', label: 'WhatsApp alerts', href: '/admin/settings/whatsapp' },
] as const;

/** Everything except the account is for owners, so other people get no tabs. */
export function SettingsHeader({ active, isOwner }: { active: (typeof TABS)[number]['key']; isOwner: boolean }) {
  return (
    <>
      <PageHeader title="Settings" />
      {isOwner && (
        <div className="mb-5">
          <FilterTabs label="Settings" items={TABS.map(({ key, label, href }) => ({ label, href, active: key === active }))} />
        </div>
      )}
    </>
  );
}
