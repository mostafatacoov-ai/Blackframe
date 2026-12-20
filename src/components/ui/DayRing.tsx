'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Dictionary } from '@/i18n/dictionaries';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const HOURS = 24;
const HOUR_MS = 420;

/** The hour at which each phase ends. The brief comes first: hour 0 is when the clock starts. */
const PHASE_END = [0, 6, 14, 20, 24];

/** One of the 24 segments, at the top of the ring. The others are the same arc, turned. */
const SEGMENT = 'M224.1 24.04A196 196 0 0 1 266.75 29.66';

const SKY = '#38bdf8';
const AMBER = '#f59e0b';

/** A day drawn as a ring of 24 hours, with a website taking shape inside it. Plays once, then stays finished. */
export function DayRing({
  label,
  phases,
  rtl,
}: {
  label: string;
  phases: Dictionary['offer']['phases'];
  rtl: boolean;
}) {
  // Finished by default: that is what visitors without animation or script see.
  const [hour, setHour] = useState(HOURS);
  const [playing, setPlaying] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const phase = PHASE_END.findIndex((end) => hour <= end);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || reducedMotion) {
      setPlaying(false);
      setHour(HOURS);
      return;
    }
    setHour(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlaying(true);
        observer.disconnect();
      },
      { threshold: 0.45 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    if (hour >= HOURS) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setHour(hour + 1), HOUR_MS);
    return () => window.clearTimeout(timer);
  }, [playing, hour]);

  const pick = (index: number) => {
    setPlaying(false);
    setHour(PHASE_END[index]);
  };

  return (
    <div>
      <div ref={ref} aria-hidden="true" className="relative mx-auto w-full max-w-[480px]">
        <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(245,158,11,0.14),transparent_72%)]" />
        <svg viewBox="0 0 440 440" className="relative block h-auto w-full">
          <Ring hour={hour} />
          <g transform={rtl ? 'matrix(-1 0 0 1 440 0)' : undefined}>
            <WebsiteSketch hour={hour} />
          </g>
          <text x="220" y="344" textAnchor="middle" direction="ltr" className="font-display font-bold" fontSize="30" fill="#ffffff">
            {hour}
            <tspan dx="6" fontSize="16" fontWeight="500" fill="#a1a1aa">
              / {HOURS}
            </tspan>
          </text>
        </svg>
      </div>

      <div role="group" aria-label={label} className="mx-auto mt-8 grid max-w-[480px] grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-2">
        {phases.map((item, i) => {
          const from = i === 0 ? -1 : PHASE_END[i - 1];
          const done = Math.min(1, Math.max(0, (hour - from) / (PHASE_END[i] - from)));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={i === phase}
              className={`rounded-md py-1.5 text-start text-xs font-medium transition-colors ${i === phase ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              <span className="mb-2.5 block h-0.5 overflow-hidden rounded-full bg-white/15">
                <span
                  className="block h-full origin-left rounded-full bg-brand-accent transition-transform duration-300 rtl:origin-right"
                  style={{ transform: `scaleX(${done})` }}
                />
              </span>
              {item.title}
            </button>
          );
        })}
      </div>

      {/* All texts share one cell, so the page doesn't move when the phase changes. */}
      <div aria-live="polite" className="mx-auto mt-4 grid max-w-[480px] text-sm leading-relaxed text-zinc-300">
        {phases.map((item, i) => (
          <p
            key={item.id}
            aria-hidden={i !== phase}
            className={`col-start-1 row-start-1 transition-opacity duration-300 ${i === phase ? 'opacity-100' : 'invisible opacity-0'}`}
          >
            {item.text}
          </p>
        ))}
      </div>
    </div>
  );
}

function Ring({ hour }: { hour: number }) {
  return (
    <>
      {Array.from({ length: HOURS }, (_, i) => {
        const lit = i < hour;
        const current = i === hour - 1 && hour < HOURS;
        return (
          <path
            key={i}
            d={SEGMENT}
            transform={i ? `rotate(${i * 15} 220 220)` : undefined}
            fill="none"
            strokeWidth="18"
            stroke={current ? '#fde68a' : lit ? AMBER : '#ffffff'}
            strokeOpacity={current ? 1 : lit ? 0.45 + (0.55 * (i + 1)) / HOURS : 0.08}
            style={{ transition: 'stroke 0.5s, stroke-opacity 0.5s' }}
          />
        );
      })}
      {/* Starting mark: the brief is confirmed. */}
      <path d="M220 4V44" stroke="#ffffff" strokeWidth="2" />
      {[
        [220, 62, '24'],
        [382, 224, '6'],
        [220, 386, '12'],
        [58, 224, '18'],
      ].map(([x, y, text]) => (
        <text key={text} x={x} y={y} textAnchor="middle" className="font-mono" fontSize="12" fill="#a1a1aa">
          {text}
        </text>
      ))}
    </>
  );
}

/** Appears at an hour, and can leave again at a later one. */
function From({ at, to = Infinity, hour, children }: { at: number; to?: number; hour: number; children: ReactNode }) {
  return <g style={{ opacity: hour >= at && hour < to ? 1 : 0, transition: 'opacity 0.5s' }}>{children}</g>;
}

/** The website, from a dashed outline to blueprint, solid blocks, real content and, at the end, online. */
function WebsiteSketch({ hour }: { hour: number }) {
  const cards = [116, 188, 260];
  return (
    <>
      <defs>
        <linearGradient id="ring-photo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbbf24" />
          <stop offset="0.55" stopColor="#b45309" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>

      {/* Brief: an empty frame */}
      <rect x="104" y="112" width="232" height="184" rx="10" fill="#0b0b10" stroke="#52525b" strokeDasharray="5 5" />

      {/* Design: a blueprint */}
      <g fill="none" stroke={SKY} strokeWidth="1.2">
        <From at={1} hour={hour}>
          <rect x="104" y="112" width="232" height="184" rx="10" />
        </From>
        <From at={2} to={8} hour={hour}>
          <path d="M104 132H336M116 122H128" />
        </From>
        <From at={3} to={10} hour={hour}>
          <path d="M116 152H196M116 164H176M116 178H190M116 186H182" />
        </From>
        <From at={4} to={11} hour={hour}>
          <rect x="220" y="144" width="104" height="68" rx="4" />
          <path d="M220 144L324 212M324 144L220 212" strokeOpacity="0.45" />
        </From>
        <From at={5} to={12} hour={hour}>
          <rect x="116" y="196" width="48" height="16" rx="8" />
        </From>
        <From at={6} to={14} hour={hour}>
          {cards.map((x) => (
            <rect key={x} x={x} y="228" width="64" height="56" rx="4" />
          ))}
        </From>
      </g>

      {/* Build: solid blocks */}
      <From at={7} hour={hour}>
        <path d="M104.6 132V122a9.4 9.4 0 0 1 9.4-9.4H326a9.4 9.4 0 0 1 9.4 9.4V132Z" fill="#27272a" />
        {[116, 124, 132].map((x) => (
          <circle key={x} cx={x} cy="122.5" r="2.4" fill="#71717a" />
        ))}
      </From>
      <From at={9} hour={hour}>
        <path d="M116 152H196M116 164H176" stroke="#71717a" strokeWidth="7" strokeLinecap="round" />
        <path d="M116 178H190M116 186H182" stroke="#3f3f46" strokeWidth="3.5" strokeLinecap="round" />
      </From>
      <From at={10} hour={hour}>
        <rect x="220" y="144" width="104" height="68" rx="5" fill="#3f3f46" />
      </From>
      <From at={11} hour={hour}>
        <rect x="116" y="196" width="48" height="16" rx="8" fill="#71717a" />
      </From>
      {cards.map((x, i) => (
        <From key={x} at={12 + i} hour={hour}>
          <rect x={x} y="228" width="64" height="56" rx="5" fill="#27272a" />
        </From>
      ))}

      {/* Content: the client's own */}
      <From at={15} hour={hour}>
        <path d="M116 152H196M116 164H176" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        <path d="M116 178H190M116 186H182" stroke="#a1a1aa" strokeWidth="3.5" strokeLinecap="round" />
      </From>
      <From at={16} hour={hour}>
        <rect x="220" y="144" width="104" height="68" rx="5" fill="url(#ring-photo)" />
        <path d="M220 206L250 178L272 196L290 182L324 208a5 5 0 0 1-5 4H225a5 5 0 0 1-5-6Z" fill="#07070a" fillOpacity="0.45" />
        <circle cx="300" cy="162" r="7" fill="#fef3c7" />
      </From>
      <From at={17} hour={hour}>
        <rect x="116" y="196" width="48" height="16" rx="8" fill={AMBER} />
      </From>
      {cards.map((x, i) => (
        <From key={x} at={18 + Math.min(i, 1)} hour={hour}>
          <rect x={x + 6} y="234" width="52" height="24" rx="3" fill={['#f59e0b', '#38bdf8', '#e4e4e7'][i]} fillOpacity="0.55" />
          <path d={`M${x + 8} 267h40M${x + 8} 275h28`} stroke="#a1a1aa" strokeWidth="3" strokeLinecap="round" />
        </From>
      ))}
      <From at={20} hour={hour}>
        <circle cx="318" cy="278" r="11" fill="#25D366" stroke="#0b0b10" strokeWidth="2.5" />
        <path d="M313.5 276h9M313.5 280.5h6" stroke="#07070a" strokeWidth="1.8" strokeLinecap="round" />
      </From>

      {/* Launch: an address, and online */}
      <From at={21} hour={hour}>
        <rect x="160" y="116.5" width="120" height="12" rx="6" fill="#0b0b10" />
        <path d="M176 122.5h86" stroke="#a1a1aa" strokeWidth="2.6" strokeLinecap="round" />
      </From>
      <From at={22} hour={hour}>
        <circle cx="168.5" cy="122.5" r="2.6" fill="#34d399" />
      </From>
      <From at={24} hour={hour}>
        <rect x="104" y="112" width="232" height="184" rx="10" fill="none" stroke={AMBER} strokeWidth="2" />
      </From>
      <From at={23} hour={hour}>
        <rect x="80" y="222" width="46" height="90" rx="8" fill="#0b0b10" stroke="#a1a1aa" strokeWidth="1.5" />
        <rect x="86" y="230" width="34" height="26" rx="3" fill="url(#ring-photo)" />
        <path d="M88 265h30M88 273h20" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <path d="M88 282h26" stroke="#a1a1aa" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="86" y="291" width="34" height="10" rx="5" fill={AMBER} />
      </From>
    </>
  );
}
