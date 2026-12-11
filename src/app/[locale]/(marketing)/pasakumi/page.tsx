import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { EventsListing, eventsListingMetadata } from '@/components/events-landing'

/*
 * Diena: "notiek tagad" un "beidzies" mainās ar datumu, ne ar saglabāšanu.
 * Saglabājot pasākumu, saraksts atsvaidzinās uzreiz (revalidateEvent).
 */
export const revalidate = 86400

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/pasakumi'>): Promise<Metadata> {
  const { locale } = await params
  return eventsListingMetadata(locale, null)
}

export default async function EventsPage({ params }: PageProps<'/[locale]/pasakumi'>) {
  const { locale } = await params
  setRequestLocale(locale)
  return <EventsListing locale={locale} kind={null} />
}
