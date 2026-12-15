import { getTranslations } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { EventCard } from '@/components/event-card'
import { EventsCarousel } from '@/components/events-carousel'
import { listPublicEvents } from '@/lib/events'
import { todayInRiga, upcomingEvents, type EventCardData } from '@/lib/event-utils'

/**
 * Sākumlapā viena rinda: reklāmas kartīte un pasākumi, kas pa trim mainās
 * pa apli (EventsCarousel). Lai lapa nesmagāk, rindā ne vairāk par šo,
 * pārējie ir lapā /pasakumi.
 */
const CAROUSEL_MAX = 24

/**
 * Sākumlapas bloks "Tuvākie pasākumi": nākamie pasākumi, jaunāk
 * pievienotie pirmie. Ja pasākumu nav, bloks neparādās vispār.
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
  const events = all.slice(0, CAROUSEL_MAX)

  const t = await getTranslations('Events')

  // Pirmā kartīte: reklāma organizatoriem, tikai bilde
  const promo = (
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
  )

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
            {all.length > 3 ? t('allEventsCount', { count: all.length }) : t('allEvents')}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <EventsCarousel
          promo={promo}
          items={events.map((event) => (
            <EventCard key={event.id} event={event} today={today} />
          ))}
          labels={{
            region: t('upcomingTitle'),
            prev: t('carouselPrev'),
            next: t('carouselNext'),
            pause: t('carouselPause'),
            play: t('carouselPlay'),
          }}
        />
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
