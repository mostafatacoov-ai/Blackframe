import type { Metadata } from 'next';
import { ClientForm } from '@/components/admin/clients/ClientForm';
import { PageHeader } from '@/components/admin/ui';
import { requirePermission } from '@/server/auth/session';
import { getBusinessSettings } from '@/server/settings';

export const metadata: Metadata = { title: 'New client' };

export default async function NewClientPage() {
  await requirePermission('clients');
  const { currency } = await getBusinessSettings();

  return (
    <>
      <PageHeader title="New client" back={{ href: '/admin/clients', label: 'Clients' }} />
      <ClientForm defaultCurrency={currency} />
    </>
  );
}
