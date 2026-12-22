import type { Block } from '@/content/blog/posts';

/**
 * Renders the body of an article. Blocks instead of free Markdown, so the type, spacing and
 * colours stay exactly the site's own: no prose plugin, no new dependency.
 */
export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="mt-10 max-w-3xl">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        switch (block.type) {
          case 'h2':
            return (
              <h2 key={key} className="mt-12 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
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
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-0.5 font-mono text-sm text-brand-accent">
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
                className="mt-10 border-s-2 border-brand-accent ps-5 font-display text-xl leading-snug text-white sm:text-2xl"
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
