import type { Block } from '@/content/blog/posts';

/** Stable section anchor ID for an `h2` block by its position in `blocks`. */
export const headingAnchor = (index: number) => `section-${index}`;

/**
 * Renders the body of an article. Blocks instead of free Markdown, so the type, spacing and
 * colours stay exactly the site's own: no prose plugin, no new dependency.
 */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="max-w-3xl">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        switch (block.type) {
          case 'h2':
            return (
              <h2
                key={key}
                id={headingAnchor(index)}
                className="mt-12 scroll-mt-28 border-t border-white/[0.08] pt-8 font-display text-2xl font-semibold leading-snug text-white first:mt-0 first:border-t-0 first:pt-0 sm:text-3xl"
              >
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={key} className="mt-8 font-display text-xl font-semibold text-white">
                {block.text}
              </h3>
            );
          case 'p':
            return (
              <p key={key} className="mt-5 text-[17px] leading-relaxed text-zinc-300">
                {block.text}
              </p>
            );
          case 'ul':
            return (
              <ul key={key} className="mt-5 space-y-3 text-[17px] leading-relaxed text-zinc-300">
                {block.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={key} className="mt-5 space-y-3 text-[17px] leading-relaxed text-zinc-300">
                {block.items.map((item, i) => (
                  <li key={item} className="flex gap-3.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-brand-accent"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            );
          case 'quote':
            return (
              <blockquote
                key={key}
                className="mt-10 rounded-e-2xl border-s-2 border-brand-accent bg-white/[0.03] py-5 pe-6 ps-6 font-display text-xl leading-snug text-white sm:text-2xl"
              >
                {block.text}
              </blockquote>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
