'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowRight, Check, Frame, MousePointer2, Pause, Play } from 'lucide-react';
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

interface HeroProps {
  dict: Dictionary['hero'];
  pauseLabel?: string;
  playLabel?: string;
}

export function Hero({ dict, pauseLabel = 'Pause animation', playLabel = 'Play animation' }: HeroProps) {
  const [stage, setStage] = useState(0);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const active = inView && pageVisible && !paused;
  const autoAdvance = active && !interacting && !reducedMotion;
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

  // Advance to the next shape. Restarts whenever the visitor picks one or resumes.
  useEffect(() => {
    if (!autoAdvance) return;
    const timer = window.setTimeout(() => setStage((s) => (s + 1) % FRAMES.length), STAGE_MS);
    return () => window.clearTimeout(timer);
  }, [stage, autoAdvance]);

  const previous = (stage - 1 + words.length) % words.length;

  return (
    <section
      ref={sectionRef}
      data-hero="true"
      className="relative isolate flex items-center overflow-hidden pb-20 pt-[calc(var(--header-h)+3rem)] lg:min-h-[100svh] lg:pb-16"
    >
      {/* Background: zero-blur radial gradients avoid expensive full-viewport GPU blur passes */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="bg-grid mask-radial absolute inset-0 opacity-70" />
        <div className="absolute inset-0 bg-[radial-gradient(640px_420px_at_35%_8%,rgba(245,158,11,0.12),transparent_70%),radial-gradient(520px_380px_at_88%_88%,rgba(56,189,248,0.1),transparent_70%)]" />
      </div>

      <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Copy: headline & lead paint immediately at opacity 1 for fast LCP */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="chip py-1.5 ps-2.5 text-[13px]">
              <span className="relative flex h-2 w-2">
                {active && !reducedMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-accent opacity-60" />
                )}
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

          <h1 className="mt-7 font-display text-[2.6rem] font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[4.1rem] xl:text-7xl">
            <span className="sr-only">{dict.sr_title}</span>
            <span aria-hidden="true">
              {dict.title_before}{' '}
              <span className="inline-grid align-bottom">
                {words.map((word, i) => (
                  <span
                    key={word}
                    className={`text-gradient col-start-1 row-start-1 whitespace-nowrap pb-[0.08em] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      i === stage
                        ? 'translate-y-0 opacity-100'
                        : i === previous
                          ? '-translate-y-[0.45em] opacity-0'
                          : 'translate-y-[0.45em] opacity-0'
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </span>
              <span className="block text-zinc-200">{dict.title_after}</span>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {dict.description}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#contact" className="btn-primary group">
              {dict.btn_start}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </a>
            <a href="#work" className="btn-secondary">
              {dict.btn_work}
            </a>
          </div>

          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-300">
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
        <div
          className="lg:col-span-5"
          onPointerEnter={() => setInteracting(true)}
          onPointerLeave={() => setInteracting(false)}
          onFocusCapture={() => setInteracting(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInteracting(false);
          }}
        >
          <div className="relative mx-auto aspect-square w-full max-w-[540px]">
            <div
              dir="ltr"
              aria-hidden="true"
              className="absolute -top-7 left-0 flex items-center gap-1.5 font-mono text-[11px] text-zinc-400"
            >
              <Frame className="h-3.5 w-3.5" />
              Frame <span className="text-zinc-200">/ {FRAMES[stage].name}</span>
            </div>

            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? playLabel : pauseLabel}
                aria-pressed={paused}
                className="absolute -top-9 end-0 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-background/80 text-zinc-300 transition-colors hover:border-white/40 hover:text-white"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            )}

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

            {/* Instant lightweight wireframe blueprint fallback (also serves reduced-motion & non-WebGL) */}
            <HeroWireframeFallback stage={stage} visible={reducedMotion} />

            {!reducedMotion && (
              <div className="absolute inset-0">
                <MorphingParticles stage={stage} active={active} reducedMotion={reducedMotion} />
              </div>
            )}

            <div
              dir="ltr"
              aria-hidden="true"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded bg-sky-500 px-2 py-0.5 font-mono text-[11px] font-semibold text-black"
            >
              {FRAMES[stage].size}
            </div>

            {/* Collaborative cursors */}
            <div
              aria-hidden="true"
              className={`absolute end-[6%] top-[14%] ${active && !reducedMotion ? 'animate-float' : ''}`}
            >
              <MousePointer2 className="h-5 w-5 fill-amber-400 text-amber-400 rtl:-scale-x-100" />
              <span className="ms-4 mt-0.5 inline-block rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-semibold text-black">
                {dict.cursor_you}
              </span>
            </div>
            <div
              aria-hidden="true"
              className={`absolute bottom-[16%] start-[4%] ${active && !reducedMotion ? 'animate-float [animation-delay:-3s]' : ''}`}
            >
              <MousePointer2 className="h-5 w-5 fill-sky-400 text-sky-400 rtl:-scale-x-100" />
              <span className="ms-4 mt-0.5 inline-block rounded-md bg-sky-400 px-2 py-0.5 text-[11px] font-semibold text-black">
                {dict.cursor_team}
              </span>
            </div>
          </div>

          {/* Stage tabs: 2x2 on narrow screens for generous touch targets and zero Arabic truncation */}
          <div role="group" aria-label={dict.stages_label} className="mx-auto mt-10 grid max-w-[540px] grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-2">
            {words.map((word, i) => (
              <button
                key={word}
                type="button"
                onClick={() => setStage(i)}
                aria-pressed={i === stage}
                className={`group rounded-lg py-1.5 text-start text-xs font-medium transition-colors ${
                  i === stage ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span className="relative mb-2 block h-0.5 overflow-hidden rounded-full bg-white/15">
                  {i === stage && (
                    <span
                      key={`${stage}-${autoAdvance}`}
                      className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-amber-400 to-sky-400 rtl:origin-right"
                      style={
                        !autoAdvance
                          ? undefined
                          : { animation: `grow-x ${STAGE_MS}ms linear forwards` }
                      }
                    />
                  )}
                </span>
                <span className="block capitalize">{word}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroWireframeFallback({ stage, visible }: { stage: number; visible: boolean }) {
  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full p-8 transition-opacity duration-500 ${
        visible ? 'opacity-90' : 'opacity-20'
      }`}
    >
      {stage === 0 && (
        <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-amber-400">
          <rect x="24" y="54" width="272" height="212" rx="12" />
          <line x1="24" y1="88" x2="296" y2="88" />
          <circle cx="44" cy="71" r="4" className="text-sky-400" />
          <circle cx="58" cy="71" r="4" className="text-sky-400" />
          <circle cx="72" cy="71" r="4" className="text-sky-400" />
          <rect x="44" y="108" width="110" height="12" rx="6" />
          <rect x="44" y="130" width="84" height="8" rx="4" opacity="0.6" />
          <rect x="44" y="152" width="58" height="20" rx="10" className="text-sky-400" />
          <rect x="174" y="106" width="102" height="72" rx="8" opacity="0.7" />
          <rect x="44" y="196" width="70" height="50" rx="6" opacity="0.7" />
          <rect x="125" y="196" width="70" height="50" rx="6" opacity="0.7" />
          <rect x="206" y="196" width="70" height="50" rx="6" opacity="0.7" />
        </g>
      )}
      {stage === 1 && (
        <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-amber-400">
          <path d="M96 112H224L240 256H80Z" />
          <path d="M124 112V96a36 36 0 0 1 72 0v16" className="text-sky-400" />
          <rect x="116" y="168" width="88" height="34" rx="17" />
        </g>
      )}
      {stage === 2 && (
        <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-amber-400">
          <rect x="24" y="54" width="272" height="212" rx="12" />
          <line x1="90" y1="54" x2="90" y2="266" />
          <rect x="108" y="74" width="52" height="38" rx="6" />
          <rect x="170" y="74" width="52" height="38" rx="6" />
          <rect x="232" y="74" width="46" height="38" rx="6" />
          <rect x="112" y="186" width="14" height="58" rx="3" />
          <rect x="136" y="160" width="14" height="84" rx="3" />
          <rect x="160" y="140" width="14" height="104" rx="3" className="text-sky-400" />
          <circle cx="236" cy="196" r="34" className="text-sky-400" />
        </g>
      )}
      {stage === 3 && (
        <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-amber-400">
          <rect x="100" y="34" width="120" height="252" rx="22" />
          <rect x="140" y="48" width="40" height="8" rx="4" />
          <rect x="114" y="74" width="92" height="58" rx="8" />
          <rect x="114" y="148" width="92" height="22" rx="6" opacity="0.7" />
          <rect x="114" y="180" width="92" height="22" rx="6" opacity="0.7" />
          <rect x="114" y="212" width="92" height="22" rx="6" opacity="0.7" />
          <rect x="206" y="96" width="76" height="34" rx="10" className="text-sky-400" />
          <rect x="38" y="188" width="76" height="34" rx="10" className="text-sky-400" />
        </g>
      )}
    </svg>
  );
}
