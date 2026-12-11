import { getTranslations } from 'next-intl/server'
import { ArrowRight, Plus } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { EventCard } from '@/components/event-card'
import { listPublicEvents } from '@/lib/events'
import { todayInRiga, upcomingEvents, type EventCardData } from '@/lib/event-utils'

/** Cik pasākumu sākumlapā. Vairāk par šo lapu tikai pagarina. */
const HOME_LIMIT = 8

/**
 * Sākumlapas josla "Tuvākie pasākumi". Ritina uz sāniem ar pirkstu vai
 * peli, bez karuseļa bibliotēkas. Ja pasākumu nav, josla neparādās vispār.
 */
export async function UpcomingEventsStrip() {
  const today = todayInRiga()
  const events = upcomingEvents(await listPublicEvents(), today)
    .filter((e) => !e.is_cancelled)
    .slice(0, HOME_LIMIT)
  if (events.length === 0) return null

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

        <ul className="-mx-6 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-3 [scrollbar-width:thin]">
          {events.map((event) => (
            <li key={event.id} className="grid w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[calc((100%-3rem)/4)]">
              <EventCard event={event} today={today} />
            </li>
          ))}
          <li className="grid w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[calc((100%-3rem)/4)]">
            <Link
              prefetch={false}
              href="/auth/login?next=%2Fdashboard%2Fpasakumi"
              className="flex flex-col items-start justify-center gap-3 rounded-2xl border border-dashed border-gold/40 p-6 transition-colors hover:bg-gold/[0.06]"
            >
              <span className="grid size-10 place-items-center rounded-full bg-gold/15 text-gold">
                <Plus className="size-5" />
              </span>
              <span className="font-display text-xl">{t('addYoursTitle')}</span>
              <span className="text-sm text-mist">{t('addYoursText')}</span>
            </Link>
          </li>
        </ul>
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
