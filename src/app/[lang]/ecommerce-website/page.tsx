import type { Metadata } from 'next';
import { ServicePageView } from '@/components/sections/ServicePageView';
import { resolveLocale } from '@/config/site';
import { getDictionary } from '@/i18n/dictionaries';
import { serviceMetadata } from '@/lib/site/metadata';

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const lang = resolveLocale((await params).lang);
  return serviceMetadata(lang, await getDictionary(lang), 'ecommerce');
}

export default async function Page({ params }: { params: Params }) {
  return <ServicePageView lang={(await params).lang} id="ecommerce" />;
}
