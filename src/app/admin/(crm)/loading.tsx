export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-4">
      <div className="h-8 w-56 rounded-lg bg-white/[0.06]" />
      <div className="h-40 rounded-xl bg-white/[0.04]" />
      <div className="h-72 rounded-xl bg-white/[0.04]" />
    </div>
  );
}
