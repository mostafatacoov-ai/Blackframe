interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'start' | 'center';
  className?: string;
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'start', className = '' }: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div className={`reveal max-w-3xl ${centered ? 'mx-auto text-center' : ''} ${className}`}>
      <p className={`eyebrow ${centered ? 'justify-center' : ''}`}>{eyebrow}</p>
      <h2 className="heading-lg mt-5 text-balance">{title}</h2>
      {subtitle && <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg">{subtitle}</p>}
    </div>
  );
}
