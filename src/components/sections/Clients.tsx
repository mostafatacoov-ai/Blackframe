'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { projects } from '@/data/projects';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface ClientsProps {
  dict: Dictionary['clients'];
  pauseLabel?: string;
  playLabel?: string;
}

export function Clients({ dict, pauseLabel = 'Pause animation', playLabel = 'Play animation' }: ClientsProps) {
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const names = projects.map((p) => p.name);
  // Each half of the track must be wider than the viewport for a seamless loop.
  const half = [...names, ...names];
  const track = [...half, ...half];

  return (
    <section aria-label={dict.label} className="relative border-y border-white/[0.06] bg-white/[0.015] py-10">
      <div className="container-x mb-7 flex items-center justify-center gap-3">
        <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">{dict.label}</p>
        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? playLabel : pauseLabel}
            aria-pressed={paused}
            className="grid h-7 w-7 place-items-center rounded-full border border-white/15 text-zinc-400 transition-colors hover:border-white/35 hover:text-white"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>
        )}
      </div>
      {reducedMotion ? (
        <ul className="container-x flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {names.map((name) => (
            <li key={name} className="font-display text-xl font-semibold text-zinc-300 sm:text-2xl">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mask-fade-x overflow-hidden" dir="ltr">
          <ul
            data-paused={paused ? 'true' : undefined}
            className="marquee-track flex w-max animate-marquee items-center"
          >
            {track.map((name, i) => (
              <li
                key={`${name}-${i}`}
                aria-hidden={i >= names.length}
                className="flex items-center gap-14 whitespace-nowrap pe-14 font-display text-2xl font-semibold text-zinc-400 transition-colors duration-300 hover:text-white sm:text-3xl"
              >
                {name}
                <span aria-hidden="true" className="text-base text-brand-accent/70">
                  ✦
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
