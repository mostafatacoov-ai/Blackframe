import type { Metadata } from 'next';
import { BlogExplorer } from '@/components/blog/BlogExplorer';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { JsonLd } from '@/components/ui/JsonLd';
import { locales, resolveLocale } from '@/config/site';
import { sortedPosts } from '@/content/blog/posts';
import { getDictionary } from '@/i18n/dictionaries';
import { blogGraph } from '@/lib/site/json-ld';
import { blogIndexMetadata } from '@/lib/site/metadata';

type Params = Promise<{ lang: string }>;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const lang = resolveLocale((await params).lang);
  return blogIndexMetadata(lang, await getDictionary(lang));
}

export default async function BlogIndexPage({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  const dict = await getDictionary(lang);
  const blog = dict.blog;

  return (
    <>
      <JsonLd data={blogGraph(lang, dict, sortedPosts)} />

      {/* Studio Header Band */}
      <section className="relative isolate overflow-hidden pb-14 pt-32 lg:pb-16 lg:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid mask-radial absolute inset-0 opacity-60" />
          <div className="absolute inset-0 bg-[radial-gradient(620px_380px_at_30%_10%,rgba(245,158,11,0.11),transparent_70%),radial-gradient(500px_340px_at_85%_85%,rgba(56,189,248,0.09),transparent_70%)]" />
        </div>

        <div className="container-x">
          <Breadcrumb lang={lang} home={dict.common.home} here={blog.crumb} />
          <header className="max-w-3xl">
            <p className="eyebrow">{blog.eyebrow}</p>
            <h1 className="heading-lg mt-5 text-balance">{blog.title}</h1>
            <p className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg">{blog.subtitle}</p>
          </header>
        </div>
      </section>

      {/* Filterable Articles Explorer */}
      <section className="border-t border-white/[0.06] pb-24 pt-12 lg:pb-32">
        <div className="container-x">
          <BlogExplorer lang={lang} posts={sortedPosts} dict={blog} />
        </div>
      </section>

      <CtaBanner dict={dict.cta} whatsappMessage={dict.common.whatsapp_message} />
    </>
  );
}
