import Link from 'next/link';
import Image from 'next/image';
import type { Locale } from '@/config/site';

interface LogoProps {
  lang: Locale;
  className?: string;
  imageClassName?: string;
  eager?: boolean;
}

export function Logo({ lang, className = '', imageClassName = 'h-12 w-auto', eager = false }: LogoProps) {
  return (
    <Link href={`/${lang}`} aria-label="Black Frame" className={`inline-flex shrink-0 items-center ${className}`}>
      <Image
        src="/images/logo.png"
        alt="Black Frame"
        width={380}
        height={391}
        loading={eager ? 'eager' : 'lazy'}
        className={imageClassName}
      />
    </Link>
  );
}
