import Link from '@/components/admin/Link';

export default function CrmNotFound() {
  return (
    <div className="crm-panel mx-auto mt-16 max-w-md p-8 text-center">
      <h1 className="font-display text-xl font-semibold text-white">Not found</h1>
      <p className="mt-2 text-sm text-zinc-400">This record doesn&apos;t exist, or someone deleted it.</p>
      <Link href="/admin" className="crm-btn-secondary mt-6">
        Back to the dashboard
      </Link>
    </div>
  );
}
