import { Suspense } from 'react';
import { Shell } from '@/components/admin/Shell';
import { FlashMessage, ToastProvider } from '@/components/admin/toast';
import { requireUser } from '@/server/auth/session';
import { db } from '@/server/db';

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const fresh = await db.row<{ total: number; printing: string | null }>(
    "SELECT COUNT(*) AS total, SUM(type = 'print3d') AS printing FROM requests WHERE status = 'new'"
  );
  const printing = Number(fresh?.printing ?? 0);

  return (
    <ToastProvider>
      <Suspense>
        <FlashMessage />
      </Suspense>
      <Shell user={{ name: user.name, email: user.email, role: user.role }} newRequests={{ web: (fresh?.total ?? 0) - printing, printing }}>
        {children}
      </Shell>
    </ToastProvider>
  );
}
