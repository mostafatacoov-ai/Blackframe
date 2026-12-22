import type { ComponentType, SVGProps } from 'react';
import { socialLinks, type SocialKey } from '@/config/site';
import { cn } from '@/lib/cn';
import { FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon } from '@/components/ui/icons';

/** Brand marks we have a glyph for. Profiles without one are not shown. */
const ICONS: Partial<Record<SocialKey, ComponentType<SVGProps<SVGSVGElement>>>> = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  linkedin: LinkedInIcon,
  tiktok: TikTokIcon,
};

interface SocialLinksProps {
  /** Brand names in the page language, used as the accessible name of each link. */
  labels: Record<string, string>;
  className?: string;
  onNavigate?: () => void;
}

/** The brand profiles as icon links: 44px targets, one accessible label each. */
export function SocialLinks({ labels, className, onNavigate }: SocialLinksProps) {
  const links = socialLinks.flatMap((link) => {
    const Icon = ICONS[link.key];
    return Icon ? [{ ...link, Icon }] : [];
  });

  if (links.length === 0) return null;

  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)}>
      {links.map(({ key, href, Icon }) => (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={labels[key]}
            title={labels[key]}
            onClick={onNavigate}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/30 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <Icon className="h-[18px] w-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
