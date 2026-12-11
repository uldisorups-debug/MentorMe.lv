import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { localePath, nameColumn } from '@/i18n/routing'
import { getLocale } from 'next-intl/server'
import { EventEditor } from './event-editor'
import { createClient } from '@/lib/supabase/server'
import { createPublicClient } from '@/lib/supabase/public'

export const metadata: Metadata = {
  title: 'Pasākums',
  robots: { index: false },
}

export default async function EditEventPage({
  params,
}: PageProps<'/[locale]/dashboard/pasakumi/[id]'>) {
  const locale = await getLocale()
  const { id } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect(localePath(locale, `/auth/login?next=/dashboard/pasakumi/${id}`))
  }

  const { data: coach } = await supabase
    .from('coach_profiles')
    .select('id, niches, is_published')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!coach) redirect(localePath(locale, '/dashboard/profile'))

  // RLS jau neļauj svešu pasākumu ielādēt, bet paļauties tikai uz to nedrīkst
  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .eq('coach_id', coach.id)
    .maybeSingle()
  if (!event) notFound()

  const publicClient = createPublicClient()
  const column = nameColumn(locale)
  const [categoryResult, regionResult] = await Promise.all([
    publicClient.from('categories').select(`slug, name_lv, ${column}`).order('sort_order'),
    publicClient.from('regions').select(`slug, name_lv, ${column}`).order('sort_order'),
  ])
  const localName = (row: Record<string, unknown>) =>
    (row[column] as string | null) || (row.name_lv as string)

  /*
   * Tēmas: profila tēmas un tās, kas pasākumam jau ir. Svešas tēmas
   * nepiedāvājam: pasākums parādās tēmu lapās, un tur tam jābūt pēc būtības.
   */
  const allowed = new Set([...(coach.niches ?? []), ...(event.niches ?? [])])
  const topics = (categoryResult.data ?? [])
    .filter((row) => allowed.has(row.slug))
    .map((row) => ({ value: row.slug, label: localName(row) }))
  const regions = (regionResult.data ?? [])
    .filter((row) => row.slug !== 'visa-latvija')
    .map((row) => ({ value: row.slug, label: localName(row) }))

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <EventEditor
        event={event}
        userId={user.id}
        profilePublished={coach.is_published}
        topics={topics}
        regions={regions}
      />
    </div>
  )
}
