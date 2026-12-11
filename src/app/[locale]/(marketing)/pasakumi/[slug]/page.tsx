import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import {
  EventDetailPage,
  EventsListing,
  eventDetailMetadata,
  eventsListingMetadata,
} from '@/components/events-landing'
import { kindFromSegment } from '@/lib/event-utils'

/*
 * Viena adrese diviem lapu veidiem: /pasakumi/retriti (visi retrīti) un
 * /pasakumi/<pasākums>. Datubāzes trigeris neļauj pasākumam aizņemt
 * veidu adreses, tāpēc tās nesajūk.
 */
export const revalidate = 86400

// Būvējam pirmajā apmeklējumā, ne katrā izvietojumā
export async function generateStaticParams(): Promise<{ locale: string; slug: string }[]> {
  return []
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/pasakumi/[slug]'>): Promise<Metadata> {
  const { locale, slug } = await params
  const kind = kindFromSegment(slug)
  return kind ? eventsListingMetadata(locale, kind) : eventDetailMetadata(slug, locale)
}

export default async function EventOrKindPage({ params }: PageProps<'/[locale]/pasakumi/[slug]'>) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const kind = kindFromSegment(slug)
  return kind ? (
    <EventsListing locale={locale} kind={kind} />
  ) : (
    <EventDetailPage slug={decodeURIComponent(slug)} locale={locale} />
  )
}
