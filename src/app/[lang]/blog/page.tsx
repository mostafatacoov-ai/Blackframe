import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { JsonLd } from '@/components/ui/JsonLd';
import { blogIndexPath } from '@/config/blog';
import { locales, resolveLocale, siteConfig } from '@/config/site';
import { sortedPosts } from '@/content/blog/posts';
import { getDictionary } from '@/i18n/dictionaries';
import { blogGraph } from '@/lib/site/json-ld';
import { shareImage } from '@/lib/site/metadata';

type Params = Promise<{ lang: string }>;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const lang = resolveLocale((await params).lang);
  const dict = await getDictionary(lang);
  const url = blogIndexPath(lang);
  const image = { url: shareImage(lang, 'home'), width: 1200, height: 630, alt: dict.blog.title };

  return {
    title: dict.blog.meta.title,
    description: dict.blog.meta.description,
    alternates: {
      canonical: url,
      languages: {
        en: blogIndexPath('en'),
        ar: blogIndexPath('ar'),
        'x-default': blogIndexPath('en'),
      },
      types: { 'text/markdown': `${url}.md` },
    },
    openGraph: {
      title: dict.blog.meta.title,
      description: dict.blog.meta.description,
      url,
      siteName: siteConfig.name,
      locale: dict.meta.og_locale,
      type: 'website',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: dict.blog.meta.title, description: dict.blog.meta.description, images: [image] },
  };
}

export default async function BlogIndexPage({ params }: { params: Params }) {
  const lang = resolveLocale((await params).lang);
  const dict = await getDictionary(lang);
  const blog = dict.blog;

  return (
    <div className="container-x pb-24 pt-32 lg:pb-32 lg:pt-36">
      <JsonLd data={blogGraph(lang, dict, sortedPosts)} />
      <Breadcrumb lang={lang} home={dict.common.home} here={blog.crumb} />

      <header className="max-w-3xl">
        <p className="eyebrow">{blog.eyebrow}</p>
        <h1 className="heading-lg mt-5 text-balance">{blog.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-zinc-400">{blog.subtitle}</p>
      </header>

      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {sortedPosts.map((post) => (
          <ArticleCard key={post.slug} lang={lang} post={post} dict={blog} />
        ))}
      </div>

      <p className="mt-14 text-sm text-zinc-400">
        <Link href={`/${lang}`} className="transition-colors hover:text-white">
          {dict.common.home}
        </Link>
      </p>
    </div>
  );
}
