import { Globe } from 'lucide-react'
import { FacebookIcon, InstagramIcon, LinkedInIcon } from '@/components/provider-icons'
import type { SocialKind, SocialLink } from '@/lib/social-links'

const ICONS: Record<SocialKind, (p: { className?: string }) => React.ReactNode> = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  linkedin: LinkedInIcon,
  website: Globe,
}

/**
 * Pogas uz speciālista Instagram, Facebook, LinkedIn un mājaslapu.
 *
 * Daudziem meistariem Instagram ir galvenā vizītkarte: tur ir darbi,
 * ko pircējs grib redzēt. Ja neviena saite nav pievienota, nerādām neko.
 * Saites ir lietotāja ievadītas, tāpēc nofollow un ugc.
 */
export function SocialLinkButtons({
  links,
  websiteLabel,
  className,
}: {
  links: SocialLink[]
  websiteLabel: string
  className?: string
}) {
  if (links.length === 0) return null
  return (
    <ul className={`flex flex-wrap gap-2 ${className ?? ''}`}>
      {links.map((link) => {
        const Icon = ICONS[link.kind]
        return (
          <li key={link.kind}>
            <a
              href={link.url}
              target="_blank"
              rel="nofollow ugc noopener noreferrer"
              aria-label={link.kind === 'website' ? `${websiteLabel}: ${link.label}` : link.label}
              className="inline-flex h-9 max-w-[16rem] items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 text-sm text-cream transition-colors hover:border-gold/50 hover:text-gold"
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{link.label}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
