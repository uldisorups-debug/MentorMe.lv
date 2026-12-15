import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { CalendarDays, GraduationCap, MapPin, Mountain, Sparkles, Sprout } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import {
  dateBadge,
  formatDay,
  formatEventDates,
  isOngoing,
  placeLabel,
  priceLabel,
  registrationOpen,
  type EventCardData,
} from '@/lib/event-utils'
import type { ExperienceKind } from '@/types/database'
import { cn } from '@/lib/utils'

export const KIND_ICONS: Record<ExperienceKind, typeof Sparkles> = {
  masterclass: Sparkles,
  course: GraduationCap,
  retreat: Mountain,
  experience: Sprout,
}

export const KIND_LABEL_KEYS = {
  masterclass: 'kindMasterclass',
  course: 'kindCourse',
  retreat: 'kindRetreat',
  experience: 'kindExperience',
} as const

/** Bez bildes: veidam atbilstošs krāsu laukums, nevis tukšs pelēks rāmis. */
const KIND_GRADIENTS: Record<ExperienceKind, string> = {
  masterclass: 'from-gold/30 via-coral/15 to-ink',
  course: 'from-sky-400/25 via-gold/10 to-ink',
  retreat: 'from-emerald-400/25 via-gold/10 to-ink',
  experience: 'from-coral/25 via-gold/15 to-ink',
}

/**
 * Bilde pasākumiem, kam organizators savu nav pievienojis: foto no
 * MentorMe.lv reklāmas (public/paraugs/publice-pasakumu.webp).
 */
export const KIND_FALLBACK_IMAGES: Record<ExperienceKind, string> = {
  masterclass: '/paraugs/pasakumi/meistarklase.webp',
  course: '/paraugs/pasakumi/kurss.webp',
  retreat: '/paraugs/pasakumi/retrits.webp',
  experience: '/paraugs/pasakumi/meistarklase.webp',
}

/**
 * Vairāki viena veida pasākumi bez bildes blakus nedrīkst izskatīties
 * pēc kopijām: pusei bilde ir spoguļattēlā (pēc id, lai vienmēr tā pati).
 */
export function fallbackMirrored(id: string): boolean {
  let sum = 0
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i)
  return sum % 2 === 1
}

/**
 * Pasākuma kartīte. Bez klienta koda: tā pati kartīte sarakstā, sākumlapā,
 * profilā un tēmu lapās. Datums ir kalendāra lapiņā, jo pēc tā cilvēks
 * izvēlas vispirms.
 */
export function EventCard({
  event,
  today,
  showOrganizer = true,
  className,
}: {
  event: EventCardData
  today: string
  showOrganizer?: boolean
  className?: string
}) {
  const t = useTranslations('Events')
  const locale = useLocale()
  const Icon = KIND_ICONS[event.kind]
  const badge = dateBadge(event.starts_on, locale)
  const price = priceLabel(event, t('free'))
  const ongoing = isOngoing(event, today)
  const open = registrationOpen(event, today)
  const status = event.is_cancelled
    ? t('cancelled')
    : event.is_sold_out
      ? t('soldOut')
      : ongoing
        ? t('ongoing')
        : null

  return (
    <Link
      prefetch={false}
      href={`/pasakumi/${event.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-hairline bg-surface transition-colors hover:border-gold/40',
        event.is_cancelled && 'opacity-70',
        className
      )}
    >
      <div className={cn('relative aspect-[16/9] bg-gradient-to-br', KIND_GRADIENTS[event.kind])}>
        {event.image_url ? (
          <Image
            src={event.image_url}
            alt={event.title}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 85vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className={cn('absolute inset-0 overflow-hidden', fallbackMirrored(event.id) && '-scale-x-100')}>
            <Image
              src={KIND_FALLBACK_IMAGES[event.kind]}
              alt=""
              fill
              sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 85vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        )}
        <div className="absolute top-3 left-3 flex min-w-12 flex-col items-center rounded-xl bg-ink/85 px-2.5 py-1.5 leading-none backdrop-blur">
          <span className="font-display text-xl text-cream">{badge.day}</span>
          <span className="mt-1 text-[11px] text-gold uppercase">{badge.month}</span>
        </div>
        {status && (
          <span className="absolute top-3 right-3 rounded-full bg-ink/85 px-2.5 py-1 text-xs text-cream backdrop-blur">
            {status}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="flex items-center gap-1.5 text-xs text-gold">
          <Icon aria-hidden="true" className="size-3.5" />
          {t(KIND_LABEL_KEYS[event.kind])}
        </span>
        <h3 className="line-clamp-2 font-display text-lg leading-snug text-balance group-hover:text-gold">
          {event.title}
        </h3>
        <p className="flex items-center gap-1.5 text-sm text-mist">
          <CalendarDays aria-hidden="true" className="size-3.5 shrink-0" />
          {formatEventDates(event, locale)}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-mist">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="truncate">{placeLabel(event, locale, t('online'))}</span>
        </p>
        {event.register_by && open && event.register_by < event.starts_on && (
          <p className="text-xs text-gold">
            {t('registerBy', { date: formatDay(event.register_by, locale) })}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          {price ? <span className="text-sm font-medium text-gold">{price}</span> : <span />}
          {showOrganizer && event.organizer && (
            <span className="truncate text-xs text-mist">{event.organizer.full_name}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
