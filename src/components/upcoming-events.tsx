import { getTranslations } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { EventCard } from '@/components/event-card'
import { listPublicEvents } from '@/lib/events'
import { todayInRiga, upcomingEvents, type EventCardData } from '@/lib/event-utils'

/**
 * Sākumlapā rādām trīs rindas. Pirmajā vietā vienmēr reklāmas kartīte
 * organizatoriem, tāpēc pasākumu ir par vienu mazāk nekā vietu:
 * telefonā 1 kolonna (3 pasākumi), planšetē 2 (5), datorā 4 (11).
 * Pārējie ir lapā /pasakumi.
 */
const SHOWN = { base: 3, sm: 5, lg: 11 }

/** Pasākums ar kārtas numuru `i` redzams tikai tur, kur tas ietilpst trijās rindās. */
function visibility(i: number): string {
  if (i >= SHOWN.sm) return 'hidden lg:grid'
  if (i >= SHOWN.base) return 'hidden sm:grid'
  return 'grid'
}

/** Poga "Visi pasākumi" apakšā tikai tad, ja kaut kas nav ietilpis. */
function moreVisibility(total: number): string | null {
  if (total > SHOWN.lg) return 'flex'
  if (total > SHOWN.sm) return 'flex lg:hidden'
  if (total > SHOWN.base) return 'flex sm:hidden'
  return null
}

/**
 * Sākumlapas bloks "Tuvākie pasākumi": nākamie pasākumi, jaunāk
 * pievienotie augšā. Ja pasākumu nav, bloks neparādās vispār.
 */
export async function UpcomingEventsStrip() {
  const today = todayInRiga()
  const all = upcomingEvents(await listPublicEvents(), today)
    .filter((e) => !e.is_cancelled)
    .sort((a, b) => {
      const ka = a.published_at ?? a.updated_at
      const kb = b.published_at ?? b.updated_at
      return ka < kb ? 1 : ka > kb ? -1 : 0
    })
  if (all.length === 0) return null
  const events = all.slice(0, SHOWN.lg)
  const more = moreVisibility(all.length)

  const t = await getTranslations('Events')

  return (
    <section aria-labelledby="tuvakie-pasakumi" className="border-b border-hairline px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="tuvakie-pasakumi" className="font-display text-3xl">
              {t('upcomingTitle')}
            </h2>
            <p className="mt-1 text-mist">{t('upcomingLead')}</p>
          </div>
          <Link prefetch={false} href="/pasakumi" className="inline-flex items-center gap-1.5 text-sm text-gold hover:underline">
            {t('allEvents')}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Pirmā kartīte: reklāma organizatoriem, tikai bilde */}
          <li className="grid">
            <Link
              prefetch={false}
              href="/dashboard/pasakumi"
              aria-label={`${t('addYoursTitle')} ${t('addYoursText')}`}
              className="grid place-items-center overflow-hidden rounded-2xl border border-gold/30 bg-[#0f0d19] transition-colors hover:border-gold/60"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/paraugs/publice-pasakumu.webp"
                alt=""
                width={1254}
                height={1254}
                className="aspect-square w-full object-contain"
              />
            </Link>
          </li>
          {events.map((event, i) => (
            <li key={event.id} className={visibility(i)}>
              <EventCard event={event} today={today} />
            </li>
          ))}
        </ul>

        {more && (
          <div className={`${more} mt-8 justify-center`}>
            <Link
              prefetch={false}
              href="/pasakumi"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-hairline px-6 text-sm transition-colors hover:border-gold/50 hover:text-gold"
            >
              {t('allEventsCount', { count: all.length })}
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

/** Pasākumu režģis profila un tēmu lapām. */
export function EventGrid({
  events,
  title,
  showOrganizer = true,
}: {
  events: EventCardData[]
  title: string
  showOrganizer?: boolean
}) {
  if (events.length === 0) return null
  const today = todayInRiga()
  return (
    <section>
      <h2 className="font-display text-2xl">{title}</h2>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2">
        {events.map((event) => (
          <li key={event.id} className="grid">
            <EventCard event={event} today={today} showOrganizer={showOrganizer} />
          </li>
        ))}
      </ul>
    </section>
  )
}
