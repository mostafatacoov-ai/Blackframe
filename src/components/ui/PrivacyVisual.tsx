import { Cookie, Database, EyeOff, Lock, ShieldCheck, Trash2 } from 'lucide-react';

/**
 * Custom studio visual for the Privacy page: shows our real data boundaries (TLS, 1 locale cookie, 0 trackers).
 */
export function PrivacyVisual() {
  return (
    <div aria-hidden="true" dir="ltr" className="relative mx-auto w-full max-w-[460px] pt-5 pb-4">
      <div className="relative rounded-sm border border-sky-400/35 bg-[#09090e] bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:18px_18px] p-5 shadow-[0_30px_80px_-30px_rgba(56,189,248,0.2)] sm:p-6">
        {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-left-[5px] -bottom-[5px]', '-right-[5px] -bottom-[5px]'].map(
          (pos) => (
            <span key={pos} className={`absolute h-2.5 w-2.5 border border-sky-400 bg-background ${pos}`} />
          )
        )}

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(240px_180px_at_25%_15%,rgba(56,189,248,0.12),transparent_70%),radial-gradient(240px_180px_at_80%_85%,rgba(245,158,11,0.12),transparent_70%)]" />

        <div className="relative space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-3">
            <span className="flex items-center gap-2.5 text-sm font-semibold text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              Plain-English Privacy
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
              TLS 1.3
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              { icon: Cookie, title: '1 Cookie', sub: 'NEXT_LOCALE only', tone: 'text-amber-300' },
              { icon: EyeOff, title: '0 Trackers', sub: 'No ad pixels', tone: 'text-sky-300' },
              { icon: Database, title: 'Private DB', sub: 'Staff-only CRM', tone: 'text-emerald-300' },
              { icon: Trash2, title: 'Your Control', sub: 'Delete anytime', tone: 'text-zinc-200' },
            ].map(({ icon: Icon, title, sub, tone }) => (
              <div key={title} className="rounded-xl border border-white/10 bg-zinc-950/90 p-3">
                <Icon className={`h-4 w-4 ${tone}`} />
                <div className="mt-2 font-display text-sm font-semibold text-white">{title}</div>
                <div className="font-mono text-[10px] text-zinc-400">{sub}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950/90 px-3.5 py-2 font-mono text-[10px] text-zinc-400">
            <span className="flex items-center gap-1.5 text-zinc-200">
              <Lock className="h-3 w-3 text-brand-accent" />
              IP hashes auto-expire
            </span>
            <span>Cairo · Hostinger</span>
          </div>
        </div>
      </div>
    </div>
  );
}
