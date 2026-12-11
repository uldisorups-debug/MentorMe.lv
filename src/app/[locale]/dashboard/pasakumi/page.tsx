import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { localePath } from '@/i18n/routing'
import { getLocale, getTranslations } from 'next-intl/server'
import { CalendarDays } from 'lucide-react'
import { NewEventButton } from './new-event-button'
import { LinkButton } from '@/components/link-button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import { formatEventDates, todayInRiga } from '@/lib/event-utils'

export const metadata: Metadata = {
  title: 'Mani pasākumi',
  robots: { index: false },
}

export default async function MyEventsPage() {
  const locale = await getLocale()
  const t = await getTranslations('EventEditor')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(localePath(locale, '/auth/login?next=/dashboard/pasakumi'))

  const { data: coach } = await supabase
    .from('coach_profiles')
    .select('id, niches, session_languages, region_slug, city')
    .eq('user_id', user.id)
    .maybeSingle()

  // Pasākums vienmēr ir kāda vārdā, tāpēc vispirms profils
  if (!coach) redirect(localePath(locale, '/dashboard/profile'))

  const { data: events } = await supabase
    .from('events')
    .select('id, title, slug, status, is_approved, hidden_by_admin, starts_on, ends_on, is_cancelled')
    .eq('coach_id', coach.id)
    .order('starts_on', { ascending: false })

  const today = todayInRiga()

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-display text-3xl">{t('listTitle')}</h1>
      <p className="mt-2 text-mist">{t('listLead')}</p>

      <div className="mt-8">
        <NewEventButton
          coachId={coach.id}
          niches={coach.niches ?? []}
          languages={coach.session_languages ?? []}
          regionSlug={coach.region_slug}
          city={coach.city}
        />
      </div>

      {!events || events.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-hairline px-6 py-12 text-center text-sm text-mist">
          {t('empty')}
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {events.map((event) => {
            const ended = event.ends_on < today
            const status = event.hidden_by_admin
              ? { label: t('statusHidden'), variant: 'ghost' as const }
              : event.status !== 'published'
                ? { label: t('statusDraft'), variant: 'outline' as const }
                : !event.is_approved
                  ? { label: t('statusPending'), variant: 'outline' as const }
                  : ended
                    ? { label: t('statusEnded'), variant: 'ghost' as const }
                    : { label: t('statusPublished'), variant: 'default' as const }
            return (
              <li
                key={event.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-hairline bg-surface p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{event.title}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-mist">
                    <CalendarDays className="size-3.5" />
                    {formatEventDates(event, locale)}
                    {event.is_cancelled && ` · ${t('cancelled')}`}
                  </p>
                </div>
                <Badge variant={status.variant}>{status.label}</Badge>
                <LinkButton href={`/dashboard/pasakumi/${event.id}`} variant="outline" className="h-9">
                  {t('edit')}
                </LinkButton>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
