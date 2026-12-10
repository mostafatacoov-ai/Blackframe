'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowRight, Check, Frame, MousePointer2 } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { offer24 } from '@/config/site';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const MorphingParticles = dynamic(() => import('@/components/ui/MorphingParticles'), { ssr: false });

/** Design-tool style labels for each particle shape (kept in English, like real tool UI). */
const FRAMES = [
  { name: 'Website', size: '1440 × 900' },
  { name: 'Store', size: '1280 × 832' },
  { name: 'Dashboard', size: '1920 × 1080' },
  { name: 'App', size: '390 × 844' },
];
const STAGE_MS = 3800;

export function Hero({ dict }: { dict: Dictionary['hero'] }) {
  const [stage, setStage] = useState(0);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const active = inView && pageVisible;
  const words = dict.rotating;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(el);
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Advance to the next shape. Restarts whenever the visitor picks one.
  useEffect(() => {
    if (reducedMotion || !active) return;
    const timer = window.setTimeout(() => setStage((s) => (s + 1) % FRAMES.length), STAGE_MS);
    return () => window.clearTimeout(timer);
  }, [stage, active, reducedMotion]);

  const previous = (stage - 1 + words.length) % words.length;

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative isolate flex items-center overflow-hidden pb-20 pt-[calc(var(--header-h)+3rem)] lg:min-h-[100svh] lg:pb-16"
    >
      {/* Background */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="bg-grid mask-radial absolute inset-0 opacity-70" />
        <div className="absolute -top-48 start-1/4 h-[520px] w-[820px] rounded-full bg-amber-500/[0.09] blur-[140px]" />
        <div className="absolute -bottom-24 end-0 h-[420px] w-[560px] rounded-full bg-sky-500/[0.08] blur-[140px]" />
      </div>

      <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Copy */}
        <div className="lg:col-span-7">
          <div className="flex animate-fade-up flex-wrap items-center gap-2.5">
            <p className="chip py-1.5 ps-2.5 text-[13px]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-accent" />
              </span>
              {dict.eyebrow}
            </p>
            {offer24.enabled && (
              <a
                href="#offer"
                className="chip group border-brand-accent bg-brand-accent py-1.5 text-[13px] font-semibold text-black transition-colors hover:border-brand-accentHover hover:bg-brand-accentHover"
              >
                {dict.offer_chip}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </a>
            )}
          </div>

          <h1 className="mt-7 animate-fade-up font-display text-[2.6rem] font-bold leading-[1.06] tracking-tight text-white [animation-delay:80ms] sm:text-6xl lg:text-[4.1rem] xl:text-7xl">
            <span className="sr-only">{dict.sr_title}</span>
            <span aria-hidden="true">
              {dict.title_before}{' '}
              <span className="inline-grid align-bottom">
                {words.map((word, i) => (
                  <span
                    key={word}
                    className={`text-gradient col-start-1 row-start-1 whitespace-nowrap pb-[0.08em] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      i === stage
                        ? 'translate-y-0 opacity-100 blur-0'
                        : i === previous
                          ? '-translate-y-[0.45em] opacity-0 blur-[6px]'
                          : 'translate-y-[0.45em] opacity-0 blur-[6px]'
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </span>
              <span className="block text-zinc-200">{dict.title_after}</span>
            </span>
          </h1>

          <p className="mt-7 max-w-xl animate-fade-up text-base leading-relaxed text-zinc-400 [animation-delay:160ms] sm:text-lg">
            {dict.description}
          </p>

          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <a href="#contact" className="btn-primary group">
              {dict.btn_start}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </a>
            <a href="#work" className="btn-secondary">
              {dict.btn_work}
            </a>
          </div>

          <ul className="mt-9 flex animate-fade-up flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-400 [animation-delay:320ms]">
            {dict.checks.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-accent/15 text-brand-accent">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual: a design-tool "frame" the particles build inside */}
        <div className="animate-fade-up [animation-delay:200ms] lg:col-span-5">
          <div className="relative mx-auto aspect-square w-full max-w-[540px]">
            <div
              dir="ltr"
              aria-hidden="true"
              className="absolute -top-7 left-0 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500"
            >
              <Frame className="h-3.5 w-3.5" />
              Frame <span className="text-zinc-300">/ {FRAMES[stage].name}</span>
            </div>

            {/* Selection box with handles */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-sm border border-sky-400/40 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:20px_20px]"
            >
              {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-left-[5px] -bottom-[5px]', '-right-[5px] -bottom-[5px]'].map(
                (pos) => (
                  <span key={pos} className={`absolute h-2.5 w-2.5 border border-sky-400 bg-background ${pos}`} />
                )
              )}
            </div>

            <div className="absolute inset-0">
              <MorphingParticles stage={stage} active={active} reducedMotion={reducedMotion} />
            </div>

            <div
              dir="ltr"
              aria-hidden="true"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded bg-sky-500 px-2 py-0.5 font-mono text-[11px] font-semibold text-black"
            >
              {FRAMES[stage].size}
            </div>

            {/* Collaborative cursors */}
            <div aria-hidden="true" className="absolute end-[6%] top-[14%] animate-float">
              <MousePointer2 className="h-5 w-5 fill-amber-400 text-amber-400 rtl:-scale-x-100" />
              <span className="ms-4 mt-0.5 inline-block rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-semibold text-black">
                {dict.cursor_you}
              </span>
            </div>
            <div aria-hidden="true" className="absolute bottom-[16%] start-[4%] animate-float [animation-delay:-3s]">
              <MousePointer2 className="h-5 w-5 fill-sky-400 text-sky-400 rtl:-scale-x-100" />
              <span className="ms-4 mt-0.5 inline-block rounded-md bg-sky-400 px-2 py-0.5 text-[11px] font-semibold text-black">
                {dict.cursor_team}
              </span>
            </div>
          </div>

          {/* Stage tabs */}
          <div role="group" aria-label={dict.stages_label} className="mx-auto mt-10 grid max-w-[540px] grid-cols-4 gap-2">
            {words.map((word, i) => (
              <button
                key={word}
                type="button"
                onClick={() => setStage(i)}
                aria-pressed={i === stage}
                className={`group text-start text-xs transition-colors ${i === stage ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <span className="relative mb-2 block h-0.5 overflow-hidden rounded-full bg-white/10">
                  {i === stage && (
                    <span
                      key={`${stage}-${active}-${reducedMotion}`}
                      className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-amber-400 to-sky-400 rtl:origin-right"
                      style={
                        reducedMotion || !active
                          ? undefined
                          : { animation: `grow-x ${STAGE_MS}ms linear forwards` }
                      }
                    />
                  )}
                </span>
                <span className="line-clamp-1 capitalize">{word}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
