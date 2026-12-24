import {
  ArrowLeftRight,
  Building2,
  Check,
  Clock,
  Layers,
  Receipt,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import type { Post } from '@/content/blog/posts';

interface ArticleVisualProps {
  slug: string;
  category: Post['category'];
  /** Compact header for blog index cards; false for the full editorial hero visual on an article page. */
  compact?: boolean;
}

/**
 * Content-specific studio visual for every blog post and category.
 * Pure HTML/SVG with zero runtime JS overhead.
 */
export function ArticleVisual({ slug, category, compact = false }: ArticleVisualProps) {
  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className={`relative overflow-hidden border border-white/10 bg-[#09090e] bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:18px_18px] ${
        compact ? 'h-44 rounded-2xl' : 'aspect-[16/7] min-h-[220px] w-full rounded-3xl sm:min-h-[260px]'
      }`}
    >
      {/* Subtle amber/sky radial wash */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(280px_180px_at_18%_20%,rgba(245,158,11,0.14),transparent_70%),radial-gradient(260px_180px_at_84%_82%,rgba(56,189,248,0.12),transparent_70%)]" />

      <div className={`relative flex h-full w-full items-center justify-center ${compact ? 'p-4' : 'p-6 sm:p-10'}`}>
        {renderScene(slug, category, compact)}
      </div>
    </div>
  );
}

function renderScene(slug: string, category: Post['category'], compact: boolean) {
  if (slug === 'website-cost-egypt-saudi-arabia' || category === 'pricing') {
    return <PricingVisual compact={compact} />;
  }
  if (slug === 'custom-store-or-salla-shopify' || category === 'ecommerce') {
    return <EcommerceCompareVisual compact={compact} />;
  }
  if (slug === 'resin-3d-printing-when' || category === 'printing') {
    return <ResinPrintingVisual compact={compact} />;
  }
  if (slug === 'arabic-english-website') {
    return <BilingualVisual compact={compact} />;
  }
  if (slug === 'contracting-company-website-saudi-arabia') {
    return <ContractingVisual compact={compact} />;
  }
  if (slug === 'website-in-24-hours-what-fits') {
    return <TwentyFourHourVisual compact={compact} />;
  }
  return <AgencyScorecardVisual compact={compact} />;
}

function PricingVisual({ compact }: { compact: boolean }) {
  const rows = [
    { label: 'Design & UX', pct: 72, color: 'bg-amber-400' },
    { label: 'AR + EN RTL', pct: 58, color: 'bg-sky-400' },
    { label: 'Integrations', pct: 86, color: 'bg-emerald-400' },
    { label: 'Launch & Care', pct: 44, color: 'bg-zinc-300' },
  ];
  return (
    <div className={`w-full ${compact ? 'max-w-[260px]' : 'max-w-xl'} rounded-2xl border border-white/15 bg-zinc-950/95 p-3.5 shadow-xl sm:p-5`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-300">
          <Receipt className="h-3.5 w-3.5 text-brand-accent" />
          Scope Breakdown
        </span>
        <span className="rounded bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
          EGP · SAR
        </span>
      </div>
      <div className="mt-3 space-y-2">
        {(compact ? rows.slice(0, 3) : rows).map((r) => (
          <div key={r.label} className="flex items-center gap-3">
            <span className="w-24 shrink-0 font-mono text-[10px] text-zinc-400">{r.label}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full ${r.color} transition-all duration-500 group-hover:opacity-90`} style={{ width: `${r.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EcommerceCompareVisual({ compact }: { compact: boolean }) {
  return (
    <div className={`grid w-full ${compact ? 'max-w-[270px] gap-2' : 'max-w-xl gap-4'} grid-cols-[1fr_auto_1fr] items-center`}>
      <div className="rounded-xl border border-white/15 bg-zinc-950/95 p-3">
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-sky-300">
          <ShoppingBag className="h-3 w-3" />
          Hosted
        </div>
        <div className="mt-2 font-display text-xs font-semibold text-white">Salla / Shopify</div>
        <div className="mt-2 space-y-1">
          <div className="h-1.5 w-4/5 rounded-full bg-sky-400/40" />
          <div className="h-1.5 w-3/5 rounded-full bg-white/15" />
        </div>
      </div>

      <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-zinc-900 text-zinc-300">
        <Scale className="h-3.5 w-3.5 text-brand-accent" />
      </span>

      <div className="rounded-xl border border-brand-accent/45 bg-brand-accent/[0.08] p-3">
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-amber-300">
          <Sparkles className="h-3 w-3" />
          Custom
        </div>
        <div className="mt-2 font-display text-xs font-semibold text-white">Next.js Store</div>
        <div className="mt-2 space-y-1">
          <div className="h-1.5 w-full rounded-full bg-brand-accent/70" />
          <div className="h-1.5 w-4/5 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
}

function ResinPrintingVisual({ compact }: { compact: boolean }) {
  return (
    <div className={`flex w-full ${compact ? 'max-w-[260px]' : 'max-w-lg'} items-center gap-4 rounded-2xl border border-white/15 bg-zinc-950/95 p-3.5 sm:p-5`}>
      <svg viewBox="0 0 120 90" className={`${compact ? 'h-20 w-24' : 'h-28 w-36'} shrink-0`}>
        <rect x="24" y="8" width="72" height="7" rx="2" fill="#a1a1aa" />
        <path d="M36 15v5M52 15v5M68 15v5M84 15v5" stroke="#d97706" strokeWidth="2" />
        <polygon points="40,22 80,22 72,62 48,62" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" strokeWidth="2" />
        <line x1="43" y1="32" x2="77" y2="32" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 2" />
        <line x1="45" y1="42" x2="75" y2="42" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 2" />
        <line x1="47" y1="52" x2="73" y2="52" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 2" />
        <line x1="16" y1="68" x2="104" y2="68" stroke="#38bdf8" strokeWidth="2" />
        <rect x="16" y="68" width="88" height="14" rx="4" fill="rgba(56,189,248,0.14)" stroke="#52525b" strokeWidth="1.5" />
      </svg>
      <div className="min-w-0 flex-1 space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
          <Layers className="h-3 w-3" />
          SLA · 0.05 mm
        </span>
        <div className="font-mono text-[11px] text-zinc-300">STL · OBJ · 3MF · STEP</div>
        <div className="flex gap-1.5 font-mono text-[9px] text-sky-300">
          <span className="rounded bg-sky-400/15 px-1.5 py-0.5">UV 405nm</span>
          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-zinc-300">Fine walls</span>
        </div>
      </div>
    </div>
  );
}

function BilingualVisual({ compact }: { compact: boolean }) {
  return (
    <div className={`grid w-full ${compact ? 'max-w-[270px] gap-2' : 'max-w-xl gap-4'} grid-cols-[1fr_auto_1fr] items-center`}>
      <div className="rounded-xl border border-sky-400/30 bg-zinc-950/95 p-3">
        <span className="font-mono text-[9px] text-sky-300">EN · dir=&quot;ltr&quot;</span>
        <div className="mt-2 h-2 w-4/5 rounded-full bg-white/75" />
        <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-white/25" />
        <div className="mt-2.5 h-4 w-12 rounded-full bg-sky-400/70" />
      </div>
      <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-zinc-900 text-brand-accent">
        <ArrowLeftRight className="h-3.5 w-3.5" />
      </span>
      <div className="rounded-xl border border-amber-400/35 bg-zinc-950/95 p-3 text-right">
        <span className="font-mono text-[9px] text-amber-300">AR · dir=&quot;rtl&quot;</span>
        <div className="mt-2 ms-auto h-2 w-4/5 rounded-full bg-white/75" />
        <div className="mt-1.5 ms-auto h-1.5 w-3/5 rounded-full bg-white/25" />
        <div className="mt-2.5 ms-auto h-4 w-12 rounded-full bg-brand-accent" />
      </div>
    </div>
  );
}

function ContractingVisual({ compact }: { compact: boolean }) {
  return (
    <div className={`w-full ${compact ? 'max-w-[260px]' : 'max-w-xl'} rounded-2xl border border-white/15 bg-zinc-950/95 p-3.5 shadow-xl sm:p-5`}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-amber-300">
          <Building2 className="h-3.5 w-3.5" />
          KSA Contractor Profile
        </span>
        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] text-emerald-300">RFQ Ready</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {['Projects', 'ISO / Safety', 'Company PDF'].map((tab, i) => (
          <div
            key={tab}
            className={`rounded-lg border px-2 py-2 text-center font-mono text-[10px] ${
              i === 0 ? 'border-brand-accent/40 bg-brand-accent/10 text-white' : 'border-white/10 bg-white/[0.03] text-zinc-400'
            }`}
          >
            {tab}
          </div>
        ))}
      </div>
    </div>
  );
}

function TwentyFourHourVisual({ compact }: { compact: boolean }) {
  return (
    <div className={`flex w-full ${compact ? 'max-w-[260px]' : 'max-w-lg'} items-center gap-4 rounded-2xl border border-brand-accent/35 bg-zinc-950/95 p-3.5 sm:p-5`}>
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-brand-accent bg-brand-accent/10">
        <div className="text-center">
          <Clock className="mx-auto h-4 w-4 text-brand-accent" />
          <span className="font-mono text-xs font-bold text-white">24h</span>
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between font-mono text-[10px] text-zinc-300">
          <span>Brief → Design → Live</span>
          <span className="text-emerald-400">Online</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-amber-400 to-sky-400" />
        </div>
        <div className="flex gap-1.5 font-mono text-[9px] text-zinc-400">
          <span className="rounded bg-white/[0.05] px-1.5 py-0.5">Pages</span>
          <span className="rounded bg-white/[0.05] px-1.5 py-0.5">WhatsApp</span>
          <span className="rounded bg-white/[0.05] px-1.5 py-0.5">Domain</span>
        </div>
      </div>
    </div>
  );
}

function AgencyScorecardVisual({ compact }: { compact: boolean }) {
  const checks = ['Live client work', 'Mobile speed check', 'Written scope', 'Post-launch owner'];
  return (
    <div className={`w-full ${compact ? 'max-w-[260px]' : 'max-w-lg'} rounded-2xl border border-white/15 bg-zinc-950/95 p-3.5 shadow-xl sm:p-5`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-sky-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Studio Checklist
        </span>
        <span className="font-mono text-[10px] text-emerald-400">4 / 4 Verified</span>
      </div>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        {(compact ? checks.slice(0, 4) : checks).map((item) => (
          <div key={item} className="flex items-center gap-1.5 rounded-lg bg-white/[0.03] px-2 py-1.5 text-[10px] text-zinc-300">
            <Check className="h-3 w-3 shrink-0 text-brand-accent" strokeWidth={3} />
            <span className="truncate">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
