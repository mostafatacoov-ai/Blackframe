'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Feeds the pointer position to the hovered `.spotlight` card inside, throttled to one animation frame. */
export function SpotlightGroup({ children, className }: { children: ReactNode; className?: string }) {
  const rafRef = useRef(0);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.spotlight');
    if (!card) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${clientX - rect.left}px`);
      card.style.setProperty('--my', `${clientY - rect.top}px`);
    });
  };

  return (
    <div onPointerMove={onPointerMove} className={className}>
      {children}
    </div>
  );
}
