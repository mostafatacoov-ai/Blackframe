/** Small line drawings for the kinds of geometry listed in the 3D printing section. Purely visual. */
export function PrintGlyph({ id, className }: { id: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {glyphs[id] ?? null}
    </svg>
  );
}

const PETALS = Array.from({ length: 12 }, (_, i) => i * 30);

const glyphs: Record<string, React.JSX.Element> = {
  detail: (
    <>
      {PETALS.map((angle) => (
        <path key={angle} transform={angle ? `rotate(${angle} 24 24)` : undefined} d="M24 15C21.2 11.5 21.6 7.5 24 5c2.4 2.5 2.8 6.5 0 10Z" />
      ))}
      <circle cx="24" cy="24" r="6" />
      <circle cx="24" cy="24" r="2" stroke="#38bdf8" />
    </>
  ),
  walls: (
    <>
      <ellipse cx="24" cy="11" rx="15" ry="5" />
      <ellipse cx="24" cy="11" rx="12.4" ry="3.6" />
      <path d="M9 11c0 12 3 20 7 28.5C18 41 21 42 24 42s6-1 8-2.5C36 31 39 23 39 11" />
      <path stroke="#38bdf8" strokeDasharray="2 3" d="M11.8 13.5C12.5 23 15 30.5 18.2 37.5M36.2 13.5C35.5 23 33 30.5 29.8 37.5" />
    </>
  ),
  organic: (
    <>
      <path d="M14 8c7-4 14 1 18 5s9 8 8 15-7 8-11 11-12 4-17-1-3-10-5-16S7 12 14 8Z" />
      <path d="M17 14c5-2 9 1 12 4s6 6 5 10-5 5-8 7-8 2-10-1-1-7-2-11-2-7 3-9Z" />
      <path stroke="#38bdf8" d="M20.5 20c3-1 5 .5 6.5 2.5s2.5 3.5 1.5 5.5-3 2-4.5 2.5-4 .5-4.5-1.5.5-4 0-5.5-1-2.7 1-3.5Z" />
    </>
  ),
  channels: (
    <>
      <path d="M6 16 26 8l16 6v20L22 42 6 35Z" />
      <path d="M6 16l16 6.5L42 14M22 22.5V42" strokeOpacity="0.5" />
      <path stroke="#38bdf8" strokeWidth="2.5" d="M9 22.5c5 1 4 6 8 7s5-6 10-6.5 4 5.5 8 4 4-6 7-7" />
    </>
  ),
  text: (
    <>
      <path d="M5 31 21 11h22L27 31Z" />
      <path d="M5 31v5h22v-5M27 36l16-20v-5" />
      <path stroke="#38bdf8" d="M15.5 26.5 23 16l1.5 10.5M18.5 22.5h5.5M33 18.5c-3.5-1.5-6.5 3.5-5.5 6 .8 2 3.5.5 4.5-2.5M33 18.5l-2 6.5" />
    </>
  ),
  miniature: (
    <>
      <circle cx="24" cy="11" r="6" />
      <path d="M18 18.5h12M20.5 18.5c.5 6-1 10.5-4.5 15.5h16c-3.5-5-5-9.5-4.5-15.5" />
      <path d="M13 34h22v3.5H13zM10.5 37.5h27V42h-27z" />
      <path stroke="#38bdf8" d="M41 5v37M39 5h4M39 42h4" />
    </>
  ),
};
