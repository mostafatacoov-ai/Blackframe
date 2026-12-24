import {
  Bell,
  Check,
  CreditCard,
  Globe,
  HardDrive,
  Layers,
  Lock,
  MousePointer2,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { ServiceId } from '@/content/services';

const FRAME_META: Record<ServiceId, { label: string; spec: string }> = {
  websites: { label: 'Website / AR + EN', spec: 'RTL + LTR · 100 SEO' },
  ecommerce: { label: 'Storefront / Checkout', spec: 'SAR · EGP · Mada · Visa' },
  webapps: { label: 'Platform / Dashboard', spec: 'Roles · Workflows · API' },
  mobile: { label: 'Mobile / iOS + Android', spec: '390 × 844 · Native UX' },
  uiux: { label: 'Design System / Tokens', spec: 'Grid · Flows · Prototype' },
  support: { label: 'Ops / Monitor & Guard', spec: '99.98% · TLS 1.3 · Backups' },
};

/**
 * Bespoke studio showcase visual for each dedicated service page.
 * Mirrors the homepage Hero frame (dot-grid, selection handles, amber/sky light) while depicting the service itself.
 */
export function ServiceHeroVisual({ id }: { id: ServiceId }) {
  const meta = FRAME_META[id];

  return (
    <div aria-hidden="true" dir="ltr" className="relative mx-auto w-full max-w-[540px] pt-7 pb-4">
      <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-brand-accent" />
          Frame <span className="text-zinc-200">/ {meta.label}</span>
        </span>
        <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400">
          Black Frame Studio
        </span>
      </div>

      {/* Studio frame with corner selection handles */}
      <div className="relative aspect-[5/4] w-full rounded-sm border border-sky-400/40 bg-[#09090e] bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:20px_20px] shadow-[0_32px_90px_-30px_rgba(245,158,11,0.22)]">
        {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-left-[5px] -bottom-[5px]', '-right-[5px] -bottom-[5px]'].map(
          (pos) => (
            <span key={pos} className={`absolute z-10 h-2.5 w-2.5 border border-sky-400 bg-background ${pos}`} />
          )
        )}

        {/* Ambient radial light inside frame */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(280px_220px_at_22%_18%,rgba(245,158,11,0.14),transparent_70%),radial-gradient(260px_220px_at_82%_82%,rgba(56,189,248,0.13),transparent_70%)]" />

        <div className="relative flex h-full w-full items-center justify-center p-5 sm:p-7">
          {id === 'websites' && <WebsitesVisual />}
          {id === 'ecommerce' && <EcommerceVisual />}
          {id === 'webapps' && <WebappsVisual />}
          {id === 'mobile' && <MobileVisual />}
          {id === 'uiux' && <UiUxVisual />}
          {id === 'support' && <SupportVisual />}
        </div>

        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-sky-500 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-black shadow-lg">
          {meta.spec}
        </div>
      </div>
    </div>
  );
}

function WebsitesVisual() {
  return (
    <div className="relative w-full space-y-3">
      {/* Main browser */}
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-zinc-950/95 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/90 px-3.5 py-2">
          <div className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#ff5f57]/80" />
            <span className="h-2 w-2 rounded-full bg-[#febc2e]/80" />
            <span className="h-2 w-2 rounded-full bg-[#28c840]/80" />
          </div>
          <div className="flex items-center gap-1.5 rounded bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
            <Lock className="h-2.5 w-2.5 text-emerald-400" />
            your-company.com
          </div>
          <span className="rounded-full border border-brand-accent/40 bg-brand-accent/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
            EN / عربي
          </span>
        </div>

        {/* Split LTR & RTL preview */}
        <div className="grid grid-cols-2 divide-x divide-white/10">
          <div className="p-4">
            <span className="inline-block rounded bg-sky-400/15 px-1.5 py-0.5 font-mono text-[9px] text-sky-300">
              LTR · EN
            </span>
            <div className="mt-3 h-2.5 w-11/12 rounded-full bg-white/80" />
            <div className="mt-1.5 h-2.5 w-3/4 rounded-full bg-white/40" />
            <div className="mt-3 space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-white/15" />
              <div className="h-1.5 w-5/6 rounded-full bg-white/15" />
            </div>
            <div className="mt-4 flex gap-2">
              <span className="h-5 w-16 rounded-full bg-brand-accent" />
              <span className="h-5 w-12 rounded-full border border-white/20" />
            </div>
          </div>

          <div className="p-4 text-right" dir="rtl">
            <span className="inline-block rounded bg-amber-400/15 px-1.5 py-0.5 font-mono text-[9px] text-amber-300" dir="ltr">
              RTL · AR
            </span>
            <div className="mt-3 ms-auto h-2.5 w-11/12 rounded-full bg-white/80" />
            <div className="mt-1.5 ms-auto h-2.5 w-2/3 rounded-full bg-white/40" />
            <div className="mt-3 space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-white/15" />
              <div className="ms-auto h-1.5 w-4/5 rounded-full bg-white/15" />
            </div>
            <div className="mt-4 flex justify-start gap-2">
              <span className="h-5 w-16 rounded-full bg-brand-accent" />
              <span className="h-5 w-12 rounded-full border border-white/20" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom SEO & Speed metrics bar */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: 'Performance', value: '99', tone: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
          { label: 'SEO & GEO', value: '100', tone: 'text-amber-300 border-amber-500/30 bg-amber-500/10' },
          { label: 'Bilingual', value: 'AR·EN', tone: 'text-sky-300 border-sky-500/30 bg-sky-500/10' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950/90 px-3 py-2.5"
          >
            <span className="text-[11px] text-zinc-400">{metric.label}</span>
            <span className={`rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-bold ${metric.tone}`}>
              {metric.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EcommerceVisual() {
  return (
    <div className="relative w-full space-y-3">
      {/* Product shelf */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { name: 'Signature', price: 'SAR 420', grad: 'from-amber-400/50 via-amber-500/20 to-zinc-900' },
          { name: 'Edition 02', price: 'SAR 680', grad: 'from-sky-400/50 via-sky-600/20 to-zinc-900', active: true },
          { name: 'Bundle', price: 'SAR 890', grad: 'from-emerald-400/40 via-zinc-700/30 to-zinc-900' },
        ].map((item) => (
          <div
            key={item.name}
            className={`rounded-2xl border p-2.5 ${
              item.active ? 'border-brand-accent/60 bg-brand-accent/[0.06]' : 'border-white/10 bg-zinc-950/90'
            }`}
          >
            <div className={`aspect-[4/3] rounded-xl bg-gradient-to-br ${item.grad}`} />
            <div className="mt-2.5 text-[11px] font-medium text-white">{item.name}</div>
            <div className="mt-1 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold text-amber-300">{item.price}</span>
              <span className="grid h-5 w-5 place-items-center rounded-full bg-white/10 text-white">
                <ShoppingBag className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout card */}
      <div className="rounded-2xl border border-white/15 bg-zinc-950/95 p-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Check className="h-4 w-4" strokeWidth={3} />
            </span>
            <div>
              <div className="text-xs font-semibold text-white">One-page checkout ready</div>
              <div className="font-mono text-[10px] text-zinc-400">Order #BF-2048 · Instant confirmation</div>
            </div>
          </div>
          <span className="font-mono text-sm font-bold text-white">SAR 1,100</span>
        </div>
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
          <CreditCard className="me-1 h-3.5 w-3.5 text-zinc-400" />
          {['Mada', 'Apple Pay', 'Visa', 'Tabby', 'COD'].map((method) => (
            <span
              key={method}
              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-300"
            >
              {method}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function WebappsVisual() {
  const bars = [42, 68, 54, 86, 64, 96, 78, 88];
  return (
    <div className="grid w-full grid-cols-12 gap-3 rounded-2xl border border-white/15 bg-zinc-950/95 p-4 shadow-2xl">
      {/* Sidebar */}
      <div className="col-span-3 flex flex-col justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
            <span className="h-1.5 w-10 rounded-full bg-white/50" />
          </div>
          {[true, false, false, false].map((active, i) => (
            <div
              key={i}
              className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 ${
                active ? 'bg-brand-accent/15 text-amber-300' : 'text-zinc-500'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-brand-accent' : 'bg-zinc-600'}`} />
              <span className={`h-1.5 flex-1 rounded-full ${active ? 'bg-amber-300/80' : 'bg-white/15'}`} />
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-sky-400/25 bg-sky-400/10 px-2 py-1.5 font-mono text-[9px] text-sky-300">
          RBAC · 4 roles
        </div>
      </div>

      {/* Main dashboard */}
      <div className="col-span-9 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Active jobs', val: '128', badge: '+14%' },
            { label: 'SLA hit', val: '99.4%', badge: 'Live' },
            { label: 'Approvals', val: '24', badge: 'Synced' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
              <div className="text-[10px] text-zinc-400">{kpi.label}</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-display text-sm font-bold text-white">{kpi.val}</span>
                <span className="font-mono text-[9px] text-emerald-400">{kpi.badge}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
          <div className="mb-2 flex items-center justify-between text-[10px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3 text-brand-accent" />
              Operations throughput
            </span>
            <span className="font-mono text-zinc-300">API 38ms</span>
          </div>
          <div className="flex h-24 items-end gap-1.5 pt-2">
            {bars.map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t ${
                  i === 5
                    ? 'bg-gradient-to-t from-amber-500 to-amber-300'
                    : i === 7
                      ? 'bg-gradient-to-t from-sky-500/80 to-sky-300'
                      : 'bg-gradient-to-t from-white/10 to-white/25'
                }`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        {/* Status pills */}
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 font-mono text-[10px]">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Webhook synced
          </span>
          <span className="text-zinc-400">MySQL · REST · Auth</span>
        </div>
      </div>
    </div>
  );
}

function MobileVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center gap-5">
      {/* Primary phone */}
      <div className="relative z-10 w-[46%] rounded-[2rem] border-2 border-white/20 bg-zinc-950 p-2.5 shadow-2xl">
        <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full bg-white/20" />
        <div className="rounded-2xl bg-gradient-to-br from-amber-400/35 via-amber-500/15 to-sky-400/25 p-3">
          <div className="flex items-center justify-between">
            <Smartphone className="h-4 w-4 text-amber-300" />
            <span className="rounded-full bg-black/50 px-2 py-0.5 font-mono text-[9px] text-white">iOS</span>
          </div>
          <div className="mt-3 h-2 w-4/5 rounded-full bg-white/80" />
          <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-white/40" />
        </div>
        <div className="mt-2.5 space-y-2">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2">
              <span className={`h-6 w-6 shrink-0 rounded-lg ${row === 0 ? 'bg-brand-accent/25' : 'bg-sky-400/20'}`} />
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-3/4 rounded-full bg-white/45" />
                <div className="h-1.5 w-1/2 rounded-full bg-white/15" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Secondary phone */}
      <div className="w-[42%] translate-y-4 rounded-[1.8rem] border border-white/15 bg-zinc-950/90 p-2.5 opacity-95 shadow-xl">
        <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-white/15" />
        <div className="rounded-xl border border-sky-400/30 bg-sky-400/10 p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[9px] text-sky-300">
            <Bell className="h-3 w-3" />
            Push alert
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/50" />
          <div className="mt-1 h-1.5 w-2/3 rounded-full bg-white/25" />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <div className="h-14 rounded-xl bg-white/[0.04]" />
          <div className="h-14 rounded-xl bg-amber-400/15" />
        </div>
        <div className="mt-2.5 flex justify-between rounded-lg border border-white/10 px-2 py-1.5 font-mono text-[9px] text-zinc-300">
          <span>App Store</span>
          <span className="text-emerald-400">Play</span>
        </div>
      </div>
    </div>
  );
}

function UiUxVisual() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between">
      {/* Top tokens row */}
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950/90 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-brand-accent" />
          <span className="font-mono text-[10px] text-zinc-300">Design Tokens</span>
        </div>
        <div className="flex items-center gap-1.5">
          {['bg-amber-400', 'bg-sky-400', 'bg-white', 'bg-zinc-600', 'bg-emerald-400'].map((swatch) => (
            <span key={swatch} className={`h-3.5 w-3.5 rounded-full border border-black/50 ${swatch}`} />
          ))}
        </div>
      </div>

      {/* Selected component with Figma-style redlines */}
      <div className="relative mx-auto my-3 w-4/5">
        <div className="relative rounded-2xl border border-sky-400/80 bg-zinc-950/95 p-5 shadow-2xl">
          {['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1'].map((p) => (
            <span key={p} className={`absolute h-2 w-2 border border-sky-400 bg-background ${p}`} />
          ))}
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded bg-sky-400/20 px-1.5 py-0.5 font-mono text-[9px] text-sky-300">
            auto-layout · gap 16px
          </span>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-display text-lg font-bold text-white">Aa</div>
              <div className="font-mono text-[9px] text-zinc-400">Space Grotesk + IBM Arabic</div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-3.5 py-1.5 text-[11px] font-semibold text-black">
              <Sparkles className="h-3 w-3" />
              Primary CTA
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="h-7 rounded-lg border border-white/15 bg-white/[0.04]" />
            <div className="h-7 rounded-lg border border-brand-accent/40 bg-brand-accent/10" />
            <div className="h-7 rounded-lg border border-sky-400/40 bg-sky-400/10" />
          </div>
        </div>
        <div className="absolute -bottom-3 -right-2 flex items-center gap-1">
          <MousePointer2 className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[9px] font-bold text-black">Prototype</span>
        </div>
      </div>

      {/* Bottom flow breadcrumbs */}
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-950/90 px-3.5 py-2 font-mono text-[10px] text-zinc-400">
        <span className="text-white">01 Wireframe</span>
        <span>→</span>
        <span className="text-amber-300">02 System</span>
        <span>→</span>
        <span className="text-sky-300">03 Interactive</span>
      </div>
    </div>
  );
}

function SupportVisual() {
  return (
    <div className="relative w-full space-y-3">
      {/* Uptime telemetry wave */}
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-zinc-950/95 p-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-semibold text-white">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Production Healthy
          </span>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
            99.98% Uptime
          </span>
        </div>

        <svg viewBox="0 0 360 88" className="mt-3 h-20 w-full">
          <defs>
            <linearGradient id="support-hero-pulse" x1="0" x2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <path
            d="M0 56 H64 L78 24 L92 72 L106 44 L120 56 H196 L210 28 L224 68 L238 48 L252 56 H360"
            fill="none"
            stroke="url(#support-hero-pulse)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="252" cy="56" r="4" fill="#38bdf8" />
        </svg>

        <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 font-mono text-[10px]">
          <div>
            <span className="block text-zinc-500">TTFB</span>
            <span className="text-white">62 ms</span>
          </div>
          <div>
            <span className="block text-zinc-500">TLS</span>
            <span className="text-emerald-400">HSTS Active</span>
          </div>
          <div>
            <span className="block text-zinc-500">Backup</span>
            <span className="text-amber-300">Daily Auto</span>
          </div>
        </div>
      </div>

      {/* Guard chips */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: ShieldCheck, label: 'Security', tone: 'text-emerald-400' },
          { icon: HardDrive, label: 'Backups', tone: 'text-amber-400' },
          { icon: Globe, label: 'SEO Care', tone: 'text-sky-400' },
        ].map(({ icon: Icon, label, tone }) => (
          <div
            key={label}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/90 py-2.5 text-xs text-zinc-200"
          >
            <Icon className={`h-3.5 w-3.5 ${tone}`} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
