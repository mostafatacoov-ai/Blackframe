'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { FileBox, Pause, Play } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const PrinterScene = dynamic(() => import('@/components/ui/PrinterScene'), { ssr: false });

/** Whatever goes wrong in the scene, or while loading it, must not take the page down with it. */
class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Frame for the 3D printing scene. `children` is the still drawing: it stays until the scene has drawn its
 * first frame, and for good where the scene can't run. The scene loads when the visitor comes near and only
 * runs while it is on screen.
 */
export function PrinterStage({
  label,
  pauseLabel,
  playLabel,
  children,
}: {
  label: string;
  pauseLabel: string;
  playLabel: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const shareRef = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [drawn, setDrawn] = useState(false);
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: '700px 0px' }
    );
    const view = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    approach.observe(el);
    view.observe(el);
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      approach.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const onFirstFrame = useCallback(() => setDrawn(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  const onSlow = useCallback(() => setSlow(true), []);
  // Runs on every frame, so it writes to the page directly.
  const onProgress = useCallback((share: number) => {
    const text = `${Math.round(share * 100)}%`;
    if (!barRef.current || !shareRef.current || shareRef.current.textContent === text) return;
    barRef.current.style.transform = `scaleX(${share})`;
    shareRef.current.textContent = text;
  }, []);

  const still = reducedMotion || slow;
  const visible = inView && pageVisible;
  const live = drawn && !failed;

  return (
    <div
      ref={ref}
      className="relative mx-auto aspect-[4/5] w-full max-w-[560px] overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(70%_45%_at_50%_72%,rgba(245,158,11,0.13),transparent),radial-gradient(60%_40%_at_70%_20%,rgba(56,189,248,0.08),transparent)]"
    >
      <div role="img" aria-label={label} className="absolute inset-0">
        <div className={`absolute inset-0 transition-opacity duration-700 ${live ? 'opacity-0' : 'opacity-100'}`}>{children}</div>
        {near && !failed && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${live ? 'opacity-100' : 'opacity-0'}`}>
            <Guard onError={onFail}>
              <PrinterScene
                running={visible && !still && !paused}
                still={still}
                visible={visible || !drawn}
                onFirstFrame={onFirstFrame}
                onProgress={onProgress}
                onSlow={onSlow}
                onFail={onFail}
              />
            </Guard>
          </div>
        )}
      </div>

      {/* Read-out in the style of printer software (kept in English, like real tool UI). */}
      <div
        dir="ltr"
        aria-hidden="true"
        className={`absolute left-5 right-16 top-5 flex items-center gap-3 font-mono text-[11px] text-zinc-400 transition-opacity duration-700 ${live ? 'opacity-100' : 'opacity-0'}`}
      >
        <FileBox className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
        <span className="text-zinc-300">your-model.stl</span>
        <span className="h-0.5 max-w-24 flex-1 overflow-hidden rounded-full bg-white/10">
          <span ref={barRef} className="block h-full origin-left rounded-full bg-brand-accent" style={{ transform: 'scaleX(0)' }} />
        </span>
        <span ref={shareRef} className="w-8 tabular-nums" />
      </div>

      {live && !still && (
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-label={paused ? playLabel : pauseLabel}
          aria-pressed={paused}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-background/85 text-zinc-100 transition-colors hover:border-white/50 hover:text-white"
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}
