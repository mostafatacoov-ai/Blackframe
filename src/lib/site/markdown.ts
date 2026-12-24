import type { Dictionary } from '@/i18n/dictionaries';
import { blogIndexPath, blogIndexMarkdownPath, blogPostMarkdownPath, blogPostPath } from '@/config/blog';
import { markdownPath, pagePath, sitePage, sitePages, type PageId } from '@/config/pages';
import { SERVICE_SLUGS_BY_KEY, serviceMarkdownPath, servicePath } from '@/config/services';
import { offer24, siteConfig, socialLinks, whatsappLink, type Locale } from '@/config/site';
import { sortedPosts, type Post } from '@/content/blog/posts';
import { servicePages, type ServicePage } from '@/content/services';
import { projects } from '@/data/projects';
import { homeQuestions, type Question } from './faq';
import { pageTexts } from './metadata';

/** The pages as Markdown, for AI assistants and other programs that read text instead of layouts. */

const absolute = (path: string) => `${siteConfig.url}${path}`;
const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n');
const numbered = (items: string[]) => items.map((item, i) => `${i + 1}. ${item}`).join('\n');
const link = (text: string, url: string) => `[${text}](${url})`;
const questions = (items: Question[]) => items.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n');

const join = (parts: Array<string | false>) => `${parts.filter(Boolean).join('\n\n')}\n`;

function contact(lang: Locale, dict: Dictionary): string {
  const wa = whatsappLink();
  return [
    `## ${dict.navbar.contact}`,
    '',
    `- ${dict.contact.email_label}: ${siteConfig.email}`,
    `- ${dict.contact.phone_label}: ${siteConfig.phoneDisplay}${wa && ` (${wa})`}`,
    `- ${dict.contact.form_title}: ${absolute(pagePath(lang, 'home'))}#contact`,
    `- ${dict.contact.location_label}: ${dict.contact.location}. ${dict.contact.location_note}`,
  ].join('\n');
}

const header = (title: string, lang: Locale, id: PageId) =>
  `# ${title}\n\n${absolute(pagePath(lang, id))}`;

function home(lang: Locale, dict: Dictionary): string {
  return join([
    header(siteConfig.name, lang, 'home'),
    `> ${dict.meta.description}`,
    `${dict.about.p1}\n\n${dict.about.p2}`,
    offer24.enabled &&
      `## ${dict.offer.eyebrow}\n\n${dict.offer.title_ask} ${dict.offer.title_receive} ${dict.offer.subtitle}\n\n${dict.offer.clock_text}\n\n${link(dict.offer_page.crumb, absolute(pagePath(lang, 'offer')))}`,
    `## ${dict.navbar.services}`,
    dict.services.items
      .map((item) => {
        const dedicated =
          item.id === 'print3d'
            ? absolute(pagePath(lang, 'printing'))
            : SERVICE_SLUGS_BY_KEY[item.id]
              ? absolute(servicePath(lang, SERVICE_SLUGS_BY_KEY[item.id]))
              : null;
        return `### ${item.title}\n\n${item.description}\n\n${list(item.points)}${dedicated ? `\n\n${link(item.title, dedicated)}` : ''}`;
      })
      .join('\n\n'),
    `## ${dict.blog.crumb}\n\n${dict.blog.subtitle}\n\n${link(dict.blog.title, absolute(blogIndexPath(lang)))}`,
    `## ${dict.work.title}`,
    projects
      .map((project) => {
        const { industry, summary } = project.content[lang];
        return `- ${link(project.name, project.url)} (${industry}, ${dict.work.markets[project.market]}): ${summary}`;
      })
      .join('\n'),
    `## ${dict.process.title}`,
    numbered(dict.process.steps.map((step) => `**${step.title}**: ${step.description}`)),
    `## ${dict.faq.eyebrow}`,
    questions(homeQuestions(lang, dict)),
    contact(lang, dict),
  ]);
}

const fit = (page: Dictionary['printing_page']['fit']) =>
  `## ${page.title}\n\n${page.text}\n\n**${page.yes_title}**\n\n${list(page.yes)}\n\n**${page.no_title}**\n\n${list(page.no)}\n\n${page.note}`;

const checklist = (page: Dictionary['printing_page']['list']) =>
  `## ${page.title}\n\n${page.text}\n\n${list(page.items.map((item) => `**${item.title}**: ${item.text}`))}`;

function printing(lang: Locale, dict: Dictionary): string {
  const { printing: section, printing_page: page } = dict;
  return join([
    header(page.title, lang, 'printing'),
    `${page.p1}\n\n${section.p2}`,
    `## ${section.like_title}\n\n${list(section.like_items.map((item) => `**${item.title}**: ${item.text}`))}`,
    `## ${section.uses_title}\n\n${list(section.uses)}`,
    `## ${section.steps_title}\n\n${numbered(section.steps.map((step) => `**${step.title}**: ${step.text}`))}`,
    fit(page.fit),
    checklist(page.list),
    `## ${page.faq_title}\n\n${questions(page.faq)}`,
    contact(lang, dict),
  ]);
}

function offer(lang: Locale, dict: Dictionary): string {
  const { offer: section, offer_page: page } = dict;
  return join([
    header(`${section.title_ask} ${section.title_receive}`, lang, 'offer'),
    section.subtitle,
    `## ${section.send_title}\n\n${list(section.send_items)}`,
    `## ${section.clock_title}\n\n${section.clock_text}`,
    `## ${section.get_title}\n\n${list(section.get_items)}`,
    `## ${section.plan_label}\n\n${numbered(section.phases.map((phase) => `**${phase.title}**: ${phase.text}`))}`,
    fit(page.fit),
    checklist(page.list),
    `## ${page.faq_title}\n\n${questions(page.faq)}`,
    contact(lang, dict),
  ]);
}

function privacy(lang: Locale, dict: Dictionary): string {
  const { privacy: page } = dict;
  return join([
    header(page.title, lang, 'privacy'),
    `${page.intro}\n\n${page.updated} ${sitePage('privacy').updated}`,
    ...page.sections.map((s) => `## ${s.title}\n\n${s.text.replace('{email}', siteConfig.email)}`),
  ]);
}

const RENDER: Record<PageId, (lang: Locale, dict: Dictionary) => string> = { home, printing, offer, privacy };

export const pageMarkdown = (lang: Locale, dict: Dictionary, id: PageId) => RENDER[id](lang, dict);

/** One article as Markdown, for AI assistants and other programs. */
export function postMarkdown(lang: Locale, dict: Dictionary, post: Post): string {
  const copy = post.copy[lang];
  const body = copy.blocks
    .map((block) => {
      if (block.type === 'h2') return `## ${block.text}`;
      if (block.type === 'h3') return `### ${block.text}`;
      if (block.type === 'p') return block.text;
      if (block.type === 'quote') return `> ${block.text}`;
      if (block.type === 'ul') return list(block.items);
      return numbered(block.items);
    })
    .join('\n\n');

  const ctaUrl = `${absolute(pagePath(lang, copy.cta.page))}${copy.cta.anchor ? `#${copy.cta.anchor}` : ''}`;

  return join([
    `# ${copy.title}`,
    `${absolute(blogPostPath(lang, post.slug))} · ${dict.blog.categories[post.category]} · ${post.updated}`,
    `> ${copy.description}`,
    `${copy.intro}\n\n${body}`,
    copy.faq.length > 0 && `## ${dict.blog.faq_title}\n\n${questions(copy.faq)}`,
    `## ${copy.cta.title}\n\n${copy.cta.text} ${link(copy.cta.label, ctaUrl)}`,
    contact(lang, dict),
  ]);
}

/** The blog index as Markdown. */
export function blogIndexMarkdown(lang: Locale, dict: Dictionary): string {
  return join([
    `# ${dict.blog.title}`,
    absolute(blogIndexPath(lang)),
    `> ${dict.blog.meta.description}`,
    dict.blog.subtitle,
    sortedPosts
      .map(
        (post) =>
          `## ${link(post.copy[lang].title, absolute(blogPostMarkdownPath(lang, post.slug)))}\n\n${post.copy[lang].description}`
      )
      .join('\n\n'),
  ]);
}

/** https://llmstxt.org: a complete bilingual guide to the site for AI assistants. */
export function llmsTxt(en: Dictionary, ar: Dictionary): string {
  const entries = (lang: Locale, dict: Dictionary) =>
    sitePages
      .map(({ id }) => `- ${link(pageTexts(dict, id).title, absolute(markdownPath(lang, id)))}: ${pageTexts(dict, id).description}`)
      .join('\n');

  const serviceEntries = (lang: Locale) =>
    servicePages
      .map((page) => {
        const copy = page.copy[lang];
        return `- ${link(copy.eyebrow, absolute(serviceMarkdownPath(lang, page.slug)))}: ${copy.meta.description}`;
      })
      .join('\n');

  const profiles = socialLinks.map((s) => s.href).join(', ');

  return join([
    `# ${siteConfig.name}`,
    `> ${en.meta.description}`,
    list([
      `Based in: ${en.contact.location}. ${en.contact.location_note}.`,
      `Services: ${en.services.items.map((item) => item.title).join('; ')}.`,
      `Languages: Arabic and English (full bilingual RTL and LTR).`,
      offer24.enabled && `24-hour website: ${en.offer.subtitle} ${en.offer.clock_text}`,
      `Contact: ${siteConfig.email}, ${siteConfig.phoneDisplay} (phone and WhatsApp), or the form at ${absolute('/en#contact')}`,
      profiles && `Profiles: ${profiles}`,
    ].filter((line) => typeof line === 'string')),
    `## Pages in English\n\n${entries('en', en)}\n- ${link(en.blog.meta.title, absolute(blogIndexMarkdownPath('en')))}: ${en.blog.meta.description}`,
    `## Pages in Arabic\n\n${entries('ar', ar)}\n- ${link(ar.blog.meta.title, absolute(blogIndexMarkdownPath('ar')))}: ${ar.blog.meta.description}`,
    `## Services in English\n\n${serviceEntries('en')}`,
    `## Services in Arabic\n\n${serviceEntries('ar')}`,
    `## Portfolio\n\n${projects
      .map((p) => `- ${link(p.name, p.url)}: ${p.content.en.summary}`)
      .join('\n')}`,
    `## Articles in English\n\n${sortedPosts
      .map((p) => `- ${link(p.copy.en.title, absolute(blogPostMarkdownPath('en', p.slug)))}: ${p.copy.en.description}`)
      .join('\n')}`,
    `## Articles in Arabic\n\n${sortedPosts
      .map((p) => `- ${link(p.copy.ar.title, absolute(blogPostMarkdownPath('ar', p.slug)))}: ${p.copy.ar.description}`)
      .join('\n')}`,
  ]);
}

/** One service page as Markdown, for AI assistants and other programs. */
export function servicePageMarkdown(lang: Locale, dict: Dictionary, page: ServicePage): string {
  const copy = page.copy[lang];
  const sections = copy.sections
    .map((section) => [`## ${section.title}`, section.text, section.items ? list(section.items) : ''].filter(Boolean).join('\n\n'))
    .join('\n\n');

  return join([
    `# ${copy.title}`,
    absolute(servicePath(lang, page.slug)),
    `> ${copy.meta.description}`,
    copy.intro,
    sections,
    `## ${copy.fit.title}\n\n${copy.fit.text}\n\n**${copy.fit.yes_title}**\n\n${list(copy.fit.yes)}\n\n**${copy.fit.no_title}**\n\n${list(copy.fit.no)}\n\n${copy.fit.note}`,
    copy.faq.length > 0 && `## ${copy.faq_title}\n\n${questions(copy.faq)}`,
    contact(lang, dict),
  ]);
}
