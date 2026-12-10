import { Suspense } from 'react';
import { Shell } from '@/components/admin/Shell';
import { FlashMessage, ToastProvider } from '@/components/admin/toast';
import { hasPermission } from '@/lib/crm/permissions';
import { requireUser } from '@/server/auth/session';
import { db } from '@/server/db';

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const canWeb = hasPermission(user, 'web');
  const canPrinting = hasPermission(user, 'printing');
  const canHr = hasPermission(user, 'hr');

  const [fresh, leaves] = await Promise.all([
    canWeb || canPrinting
      ? db.row<{ total: number; printing: string | null }>(
          "SELECT COUNT(*) AS total, SUM(type = 'print3d') AS printing FROM requests WHERE status = 'new'"
        )
      : null,
    canHr ? db.row<{ pending: number }>("SELECT COUNT(*) AS pending FROM hr_leaves WHERE status = 'pending'") : null,
  ]);
  const printing = Number(fresh?.printing ?? 0);

  return (
    <ToastProvider>
      <Suspense>
        <FlashMessage />
      </Suspense>
      <Shell
        user={{ name: user.name, email: user.email, role: user.role, permissions: user.permissions }}
        newRequests={{
          web: canWeb ? (fresh?.total ?? 0) - printing : 0,
          printing: canPrinting ? printing : 0,
        }}
        pendingLeaves={Number(leaves?.pending ?? 0)}
      >
        {children}
      </Shell>
    </ToastProvider>
  );
}
