import { ToastProvider } from '@/components/admin/toast';
import { Logo } from '@/components/ui/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <div className="mb-8">
          <Logo lang="en" />
        </div>
        <div className="crm-panel w-full max-w-sm p-6 sm:p-8">{children}</div>
      </main>
    </ToastProvider>
  );
}
