import type { Dictionary } from '@/i18n/dictionaries';
import { blogIndexPath, blogPostPath } from '@/config/blog';
import { pagePath, sitePage, type PageId } from '@/config/pages';
import { SERVICE_SLUGS_BY_KEY, servicePath } from '@/config/services';
import { siteConfig, type Locale } from '@/config/site';
import type { Post } from '@/content/blog/posts';
import type { ServicePage } from '@/content/services';
import { projects } from '@/data/projects';
import type { Question } from './faq';
import { pageTexts, shareImage } from './metadata';

/**
 * Structured data (schema.org) for search engines and AI assistants.
 * Only facts that are also visible on the site: no ratings, prices or addresses that don't exist.
 */

type Node = Record<string, unknown>;

const absolute = (path: string) => `${siteConfig.url}${path}`;
const ORGANIZATION = { '@id': `${siteConfig.url}/#organization` };
const WEBSITE = { '@id': `${siteConfig.url}/#website` };
const pageUrl = (lang: Locale, id: PageId) => absolute(pagePath(lang, id));

const serviceUrlForKey = (lang: Locale, key: string): string | undefined => {
  if (key === 'print3d') return pageUrl(lang, 'printing');
  const slug = SERVICE_SLUGS_BY_KEY[key];
  return slug ? absolute(servicePath(lang, slug)) : undefined;
};

const AREAS = [
  { '@type': 'Country', name: 'Egypt' },
  { '@type': 'Country', name: 'Saudi Arabia' },
];

function organization(lang: Locale, dict: Dictionary): Node {
  const profiles = Object.values(siteConfig.social).filter(Boolean);
  return {
    // Both: some readers only look for Organization, and ProfessionalService says what kind.
    '@type': ['Organization', 'ProfessionalService'],
    ...ORGANIZATION,
    name: siteConfig.name,
    alternateName: 'بلاك فريم',
    url: siteConfig.url,
    logo: { '@type': 'ImageObject', url: absolute('/images/logo.png'), width: 380, height: 391 },
    image: absolute(shareImage(lang, 'home')),
    description: dict.meta.description,
    email: siteConfig.email,
    telephone: siteConfig.phoneHref.replace('tel:', ''),
    address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
    areaServed: AREAS,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: siteConfig.email,
      telephone: siteConfig.phoneHref.replace('tel:', ''),
      availableLanguage: ['ar', 'en'],
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: dict.navbar.services,
      itemListElement: dict.services.items.map((item) => {
        const url = serviceUrlForKey(lang, item.id);
        return {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: item.title,
            description: item.description,
            ...(url && { url }),
          },
        };
      }),
    },
    knowsLanguage: ['ar', 'en'],
    ...(profiles.length > 0 && { sameAs: profiles }),
  };
}

const website = (): Node => ({
  '@type': 'WebSite',
  ...WEBSITE,
  name: siteConfig.name,
  alternateName: 'بلاك فريم',
  url: siteConfig.url,
  inLanguage: ['en', 'ar'],
  publisher: ORGANIZATION,
});

function webPage(lang: Locale, dict: Dictionary, id: PageId, extra: Node = {}): Node {
  const url = pageUrl(lang, id);
  const { title, description } = pageTexts(dict, id);
  return {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: lang,
    isPartOf: WEBSITE,
    datePublished: sitePage(id).updated,
    dateModified: sitePage(id).updated,
    primaryImageOfPage: { '@type': 'ImageObject', url: absolute(shareImage(lang, id)), width: 1200, height: 630 },
    ...extra,
  };
}

const faqPage = (lang: Locale, id: PageId, questions: Question[]): Node => ({
  '@type': 'FAQPage',
  '@id': `${pageUrl(lang, id)}#faq`,
  inLanguage: lang,
  isPartOf: { '@id': `${pageUrl(lang, id)}#webpage` },
  mainEntity: questions.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const breadcrumb = (lang: Locale, dict: Dictionary, id: PageId, name: string): Node => ({
  '@type': 'BreadcrumbList',
  '@id': `${pageUrl(lang, id)}#breadcrumb`,
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: dict.common.home, item: pageUrl(lang, 'home') },
    { '@type': 'ListItem', position: 2, name, item: pageUrl(lang, id) },
  ],
});

const graph = (...nodes: Node[]): Node => ({ '@context': 'https://schema.org', '@graph': nodes });

/**
 * One Service node per service we offer, so search engines and AI assistants can read the offer
 * as services rather than as catalogue lines. A service gets a `url` only when it has a page.
 */
const serviceNodes = (lang: Locale, dict: Dictionary): Node[] =>
  dict.services.items.map((item) => {
    const url = serviceUrlForKey(lang, item.id);
    return {
      '@type': 'Service',
      '@id': `${siteConfig.url}/#service-${item.id}`,
      name: item.title,
      description: item.description,
      serviceType: item.title,
      provider: ORGANIZATION,
      areaServed: AREAS,
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: url ?? pageUrl(lang, 'home'),
        availableLanguage: ['ar', 'en'],
      },
      ...(url && { url }),
    };
  });

export const homeGraph = (lang: Locale, dict: Dictionary, questions: Question[]): Node =>
  graph(
    organization(lang, dict),
    website(),
    webPage(lang, dict, 'home', { about: ORGANIZATION }),
    ...serviceNodes(lang, dict),
    {
      '@type': 'ItemList',
      '@id': `${pageUrl(lang, 'home')}#work`,
      name: dict.work.title,
      itemListElement: projects.map((project, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'CreativeWork',
          name: project.name,
          url: project.url,
          description: project.content[lang].summary,
          image: absolute(project.images.cover),
          creator: ORGANIZATION,
        },
      })),
    },
    faqPage(lang, 'home', questions)
  );

/** A page about one service. */
export function serviceGraph(
  lang: Locale,
  dict: Dictionary,
  id: 'printing' | 'offer',
  service: { name: string; type: string; description: string; crumb: string },
  questions: Question[]
): Node {
  const url = pageUrl(lang, id);
  return graph(
    organization(lang, dict),
    website(),
    webPage(lang, dict, id, {
      breadcrumb: { '@id': `${url}#breadcrumb` },
      mainEntity: { '@id': `${url}#service` },
    }),
    breadcrumb(lang, dict, id, service.crumb),
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: service.name,
      serviceType: service.type,
      description: service.description,
      url,
      provider: ORGANIZATION,
      areaServed: AREAS,
      image: absolute(shareImage(lang, id)),
    },
    faqPage(lang, id, questions)
  );
}

export const privacyGraph = (lang: Locale, dict: Dictionary): Node =>
  graph(
    organization(lang, dict),
    website(),
    webPage(lang, dict, 'privacy', {
      about: ORGANIZATION,
      breadcrumb: { '@id': `${pageUrl(lang, 'privacy')}#breadcrumb` },
    }),
    breadcrumb(lang, dict, 'privacy', dict.privacy.crumb)
  );

/** The blog index: a Blog node with every article in it, so the list is machine-readable. */
export const blogGraph = (lang: Locale, dict: Dictionary, posts: Post[]): Node => {
  const url = absolute(blogIndexPath(lang));
  return graph(
    organization(lang, dict),
    website(),
    {
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      name: dict.blog.meta.title,
      description: dict.blog.meta.description,
      inLanguage: lang,
      isPartOf: WEBSITE,
      primaryImageOfPage: { '@type': 'ImageObject', url: absolute(shareImage(lang, 'home')), width: 1200, height: 630 },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    breadcrumbAt(lang, dict, dict.blog.crumb, url),
    {
      '@type': 'Blog',
      '@id': `${url}#blog`,
      name: dict.blog.title,
      description: dict.blog.subtitle,
      inLanguage: lang,
      isPartOf: { '@id': `${url}#webpage` },
      publisher: ORGANIZATION,
      blogPost: posts.map((post) => ({
        '@type': 'BlogPosting',
        '@id': `${absolute(blogPostPath(lang, post.slug))}#article`,
        headline: post.copy[lang].title,
        description: post.copy[lang].description,
        url: absolute(blogPostPath(lang, post.slug)),
        datePublished: post.date,
        dateModified: post.updated,
        inLanguage: lang,
        author: ORGANIZATION,
      })),
    }
  );
};

/** One article: BlogPosting + 3-level BreadcrumbList + FAQPage, linked to the site's Organization. */
export function articleGraph(lang: Locale, dict: Dictionary, post: Post): Node {
  const url = absolute(blogPostPath(lang, post.slug));
  const blogUrl = absolute(blogIndexPath(lang));
  const copy = post.copy[lang];
  const wordCount = [
    copy.intro,
    ...copy.blocks.flatMap((b) => ('items' in b ? b.items : [b.text])),
  ]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return graph(
    organization(lang, dict),
    website(),
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: copy.title,
      description: copy.description,
      inLanguage: lang,
      datePublished: post.date,
      dateModified: post.updated,
      timeRequired: `PT${post.minutes}M`,
      wordCount,
      articleSection: dict.blog.categories[post.category],
      image: absolute(shareImage(lang, post.cover)),
      url,
      mainEntityOfPage: { '@id': `${url}#webpage` },
      author: ORGANIZATION,
      publisher: ORGANIZATION,
      isPartOf: { '@id': `${blogUrl}#blog` },
    },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: copy.title,
      description: copy.description,
      inLanguage: lang,
      isPartOf: WEBSITE,
      datePublished: post.date,
      dateModified: post.updated,
      primaryImageOfPage: { '@type': 'ImageObject', url: absolute(shareImage(lang, post.cover)), width: 1200, height: 630 },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    breadcrumbAt(lang, dict, copy.title, url, { name: dict.blog.crumb, url: blogUrl }),
    ...(copy.faq.length > 0 ? [faqPageAt(lang, url, copy.faq)] : [])
  );
}

/** Breadcrumb for a page that is two levels below home (Home / Blog / article). */
const breadcrumbAt = (lang: Locale, dict: Dictionary, name: string, url: string, parent?: { name: string; url: string }): Node => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#breadcrumb`,
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: dict.common.home, item: absolute(pagePath(lang, 'home')) },
    ...(parent ? [{ '@type': 'ListItem', position: 2, name: parent.name, item: parent.url }] : []),
    { '@type': 'ListItem', position: parent ? 3 : 2, name, item: url },
  ],
});

const faqPageAt = (lang: Locale, url: string, questions: Question[]): Node => ({  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  inLanguage: lang,
  isPartOf: { '@id': `${url}#webpage` },
  mainEntity: questions.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

/** One service page: WebPage + Service + BreadcrumbList + FAQPage, all tied to the Organization. */
export function servicePageGraph(lang: Locale, dict: Dictionary, page: ServicePage): Node {
  const url = absolute(servicePath(lang, page.slug));
  const copy = page.copy[lang];
  return graph(
    organization(lang, dict),
    website(),
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: copy.meta.title,
      description: copy.meta.description,
      inLanguage: lang,
      isPartOf: WEBSITE,
      datePublished: page.updated,
      dateModified: page.updated,
      breadcrumb: { '@id': `${url}#breadcrumb` },
      mainEntity: { '@id': `${url}#service` },
      primaryImageOfPage: { '@type': 'ImageObject', url: absolute(shareImage(lang, page.cover)), width: 1200, height: 630 },
    },
    breadcrumbAt(lang, dict, copy.crumb, url),
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: copy.title,
      serviceType: copy.eyebrow,
      description: copy.meta.description,
      url,
      provider: ORGANIZATION,
      areaServed: AREAS,
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: url,
        availableLanguage: ['ar', 'en'],
      },
      image: absolute(shareImage(lang, page.cover)),
    },
    ...(copy.faq.length > 0 ? [faqPageAt(lang, url, copy.faq)] : [])
  );
}
