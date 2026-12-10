import { Activity, HardDrive, Lock, MousePointer2, ShieldCheck, ShoppingBag } from 'lucide-react';

/** Small decorative UI mock-ups for each service card. Purely visual. */
export function ServiceArt({ id }: { id: string }) {
  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className="relative h-40 overflow-hidden rounded-2xl border border-white/[0.07] bg-black/40 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:16px_16px]"
    >
      {art[id] ?? null}
    </div>
  );
}

const line = 'h-1.5 rounded-full bg-white/15';

/** Half the width of the 3D printed lattice at a height: narrow at the plate, wider towards the resin. */
const latticeWidth = (y: number) => 30 + Math.sin(((y - 34) / 110) * 2.3) * 24;

/** Its strands, waving one way on the front and the other way on the back. */
const latticeStrands = (wave: number) =>
  [-1, -0.6, -0.2, 0.2, 0.6, 1]
    .map((i) => {
      const points = Array.from({ length: 33 }, (_, k) => {
        const y = 35 + k * 3.4;
        return `${(120 + i * latticeWidth(y) + Math.sin(y * 0.15) * wave).toFixed(1)} ${y.toFixed(1)}`;
      });
      return `M${points.join('L')}`;
    })
    .join('');

const latticeJoints = [58, 79, 100, 121]
  .map((y) => `M${(120 - latticeWidth(y)).toFixed(1)} ${y}Q120 ${y + 11} ${(120 + latticeWidth(y)).toFixed(1)} ${y}`)
  .join('');

const art: Record<string, React.JSX.Element> = {
  website: (
    <div className="absolute inset-x-6 top-6 bottom-0 rounded-t-xl border border-b-0 border-white/10 bg-zinc-950 transition-transform duration-500 group-hover:-translate-y-2">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
        <span className="mx-auto flex h-3 w-2/5 items-center justify-center gap-1 rounded bg-white/[0.06]">
          <Lock className="h-2 w-2 text-zinc-500" />
        </span>
      </div>
      <div className="grid grid-cols-5 gap-4 p-4">
        <div className="col-span-3 space-y-2">
          <div className="h-2.5 w-11/12 rounded-full bg-white/40" />
          <div className="h-2.5 w-2/3 rounded-full bg-white/40" />
          <div className={`${line} mt-3 w-full`} />
          <div className={`${line} w-4/5`} />
          <div className="mt-3 h-4 w-16 rounded-full bg-brand-accent transition-all duration-500 group-hover:w-20" />
        </div>
        <div className="col-span-2 h-[4.5rem] rounded-lg bg-gradient-to-br from-amber-400/50 via-amber-500/20 to-sky-400/40" />
      </div>
    </div>
  ),
  ecommerce: (
    <div className="absolute inset-0 flex items-center justify-center gap-3 px-6">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-1/4 rounded-xl border border-white/10 bg-zinc-950 p-2 transition-transform duration-500 group-hover:-translate-y-1.5"
          style={{ transitionDelay: `${i * 70}ms` }}
        >
          <div
            className={`aspect-square rounded-lg ${
              ['bg-gradient-to-br from-amber-400/50 to-amber-700/20', 'bg-gradient-to-br from-sky-400/50 to-sky-700/20', 'bg-gradient-to-br from-zinc-300/40 to-zinc-700/20'][i]
            }`}
          />
          <div className={`${line} mt-2 w-4/5`} />
          <div className="mt-1.5 h-2 w-8 rounded-full bg-brand-accent/70" />
        </div>
      ))}
      <div className="absolute end-5 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-zinc-900 transition-transform duration-500 group-hover:scale-110">
        <ShoppingBag className="h-4 w-4 text-zinc-300" />
        <span className="absolute -end-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-brand-accent text-[9px] font-bold text-black">
          3
        </span>
      </div>
    </div>
  ),
  webapp: (
    <div className="absolute inset-0 flex items-end gap-2 px-7 pb-6 pt-10">
      {[40, 65, 50, 85, 60, 95, 75].map((h, i) => (
        <div
          key={i}
          className={`flex-1 origin-bottom scale-y-[0.65] rounded-t-md transition-transform duration-700 group-hover:scale-y-100 ${
            i === 5 ? 'bg-gradient-to-t from-amber-500 to-amber-300' : 'bg-gradient-to-t from-white/10 to-white/25'
          }`}
          style={{ height: `${h}%`, transitionDelay: `${i * 50}ms` }}
        />
      ))}
      <div className="absolute start-7 top-5 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-sky-400" />
        <span className={`${line} w-16`} />
      </div>
    </div>
  ),
  mobile: (
    <div className="absolute inset-0 flex items-end justify-center gap-4">
      {[0, 1].map((i) => (
        <div
          key={i}
          className={`w-20 rounded-t-2xl border border-b-0 border-white/15 bg-zinc-950 p-1.5 pb-0 transition-transform duration-500 ${
            i === 0 ? 'h-32 group-hover:-translate-y-1' : 'h-28 group-hover:-translate-y-3'
          }`}
        >
          <div className="mx-auto mb-2 mt-0.5 h-1 w-6 rounded-full bg-white/20" />
          <div
            className={`h-10 rounded-lg ${i === 0 ? 'bg-gradient-to-br from-amber-400/50 to-amber-700/10' : 'bg-gradient-to-br from-sky-400/50 to-sky-700/10'}`}
          />
          <div className="mt-2 space-y-1.5 px-0.5">
            <div className={`${line} w-full`} />
            <div className={`${line} w-2/3`} />
          </div>
        </div>
      ))}
    </div>
  ),
  uiux: (
    <div className="absolute inset-0">
      <div className="absolute left-1/2 top-1/2 h-16 w-36 -translate-x-1/2 -translate-y-1/2 border border-sky-400/70 transition-all duration-500 group-hover:w-40">
        {['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1'].map((p) => (
          <span key={p} className={`absolute h-2 w-2 border border-sky-400 bg-zinc-950 ${p}`} />
        ))}
        <div className="flex h-full items-center justify-center">
          <div className="h-5 w-24 rounded-full bg-brand-accent/80" />
        </div>
      </div>
      <MousePointer2 className="absolute bottom-7 right-[26%] h-5 w-5 fill-white text-white transition-transform duration-500 group-hover:-translate-x-2 group-hover:-translate-y-2" />
      <div className="absolute bottom-4 left-5 flex gap-1.5">
        {['bg-amber-400', 'bg-sky-400', 'bg-zinc-200', 'bg-zinc-600'].map((c) => (
          <span key={c} className={`h-4 w-4 rounded-full border border-black/50 ${c}`} />
        ))}
      </div>
    </div>
  ),
  print3d: (
    <svg viewBox="0 0 240 160" className="absolute inset-0 h-full w-full">
      <defs>
        <clipPath id="print-art-vat">
          <rect width="240" height="128" />
        </clipPath>
        <linearGradient id="print-art-resin" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="128">
          <stop offset="0" stopColor="#d98206" />
          <stop offset="0.7" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="128" rx="78" ry="9" fill="#38bdf8" className="opacity-30 transition-opacity duration-700 group-hover:opacity-70" />
      <g clipPath="url(#print-art-vat)">
        <g className="transition-transform duration-700 group-hover:-translate-y-3">
          <path d="M112 -20h16V22h-16z" fill="#3f3f46" />
          <rect x="72" y="18" width="96" height="9" rx="2.5" fill="#a1a1aa" />
          <rect x="84" y="31" width="72" height="7" rx="3.5" fill="#d98206" />
          <path d="M92 27v4M106 27v4M120 27v4M134 27v4M148 27v4" stroke="#d98206" strokeWidth="2" />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={latticeStrands(-5)} stroke="#7a4304" strokeWidth="4" />
            <path d={latticeJoints} stroke="#a8610a" strokeWidth="3.5" />
            <path d={latticeStrands(5)} stroke="url(#print-art-resin)" strokeWidth="4.5" />
          </g>
        </g>
      </g>
      <path d="M34 128h172" stroke="#38bdf8" strokeWidth="1.5" className="opacity-70 transition-opacity duration-700 group-hover:opacity-100" />
      <path d="M30 122v22a6 6 0 0 0 6 6H204a6 6 0 0 0 6-6V122" fill="#f59e0b" fillOpacity="0.12" stroke="#52525b" strokeWidth="2" />
    </svg>
  ),
  support: (
    <div className="absolute inset-0">
      <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 top-6 h-20 w-full">
        <defs>
          <linearGradient id="pulse" x1="0" x2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <polyline
          fill="none"
          stroke="url(#pulse)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          points="0,70 60,70 80,70 95,30 110,95 125,55 140,70 220,70 235,40 250,90 262,62 275,70 400,70"
        />
      </svg>
      <div className="absolute inset-x-5 bottom-4 flex gap-2">
        {[ShieldCheck, HardDrive, Activity].map((Icon, i) => (
          <span key={i} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-zinc-950 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <Icon className="h-3.5 w-3.5 text-zinc-400" />
          </span>
        ))}
      </div>
    </div>
  ),
};
