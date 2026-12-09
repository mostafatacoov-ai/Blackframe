import type { Dictionary } from '@/i18n/dictionaries';
import { projects } from '@/data/projects';

export function Clients({ dict }: { dict: Dictionary['clients'] }) {
  const names = projects.map((p) => p.name);
  // Each half of the track must be wider than the viewport for a seamless loop.
  const half = [...names, ...names];
  const track = [...half, ...half];

  return (
    <section aria-label={dict.label} className="relative border-y border-white/[0.06] bg-white/[0.015] py-10">
      <p className="mb-7 text-center text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">{dict.label}</p>
      <div className="mask-fade-x overflow-hidden" dir="ltr">
        <ul className="marquee-track flex w-max animate-marquee items-center">
          {track.map((name, i) => (
            <li
              key={`${name}-${i}`}
              aria-hidden={i >= names.length}
              className="flex items-center gap-14 whitespace-nowrap pe-14 font-display text-2xl font-semibold text-zinc-600 transition-colors duration-300 hover:text-white sm:text-3xl"
            >
              {name}
              <span className="text-base text-brand-accent/60">✦</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
