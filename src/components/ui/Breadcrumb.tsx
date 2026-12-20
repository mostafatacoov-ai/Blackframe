import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Locale } from '@/config/site';

export function Breadcrumb({ lang, home, here }: { lang: Locale; home: string; here: string }) {
  return (
    <nav aria-label={`${home} / ${here}`} className="mb-8">
      <ol className="flex items-center gap-2 text-sm text-zinc-400">
        <li>
          <Link href={`/${lang}`} className="inline-block py-1.5 transition-colors hover:text-white">
            {home}
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-3.5 w-3.5 text-zinc-600 rtl:rotate-180" />
        </li>
        <li aria-current="page" className="text-zinc-200">
          {here}
        </li>
      </ol>
    </nav>
  );
}
