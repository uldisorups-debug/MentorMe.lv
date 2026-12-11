import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Link } from '@/i18n/navigation'
import { AdminRow, EmptyState } from '@/components/admin/admin-row'
import { EventActions } from '@/components/admin/moderation-actions'
import { createClient } from '@/lib/supabase/server'
import { formatEventDates, todayInRiga } from '@/lib/event-utils'

export const metadata: Metadata = { title: 'Pasākumi', robots: { index: false } }

/**
 * Pasākumi. Augšā tie, kas gaida apstiprinājumu: publicēti, bet
 * organizators vēl nav apstiprināts. Pēc tam visi pārējie.
 */
export default async function AdminEventsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: events }, me] = await Promise.all([
    supabase
      .from('events')
      .select('id, coach_id, slug, title, kind, status, is_approved, hidden_by_admin, starts_on, ends_on, city, country, attendance, created_at, coach_profiles(full_name, slug)')
      .order('created_at', { ascending: false })
      .limit(300),
    supabase.from('profiles').select('display_name').eq('id', user!.id).maybeSingle(),
  ])

  const admin = { adminId: user!.id, adminName: me.data?.display_name ?? null }
  const organizer = (row: unknown) => {
    const v = Array.isArray(row) ? row[0] : row
    return (v as { full_name?: string; slug?: string } | null) ?? null
  }
  const today = todayInRiga()
  const rows = (events ?? []).sort((a, b) => {
    const pa = a.status === 'published' && !a.is_approved && !a.hidden_by_admin ? 0 : 1
    const pb = b.status === 'published' && !b.is_approved && !b.hidden_by_admin ? 0 : 1
    return pa - pb
  })
  const pending = rows.filter((e) => e.status === 'published' && !e.is_approved && !e.hidden_by_admin).length

  return (
    <div>
      <h2 className="font-display text-xl">Pasākumi</h2>
      <p className="mt-1 text-sm text-mist">
        Pirmo organizatora pasākumu apstiprini šeit. Apstiprinot uzticies
        organizatoram: viņa nākamie pasākumi parādās uzreiz.
        {pending > 0 && <strong className="ml-1 text-gold">Gaida: {pending}.</strong>}
      </p>

      {rows.length === 0 ? (
        <div className="mt-6"><EmptyState>Nav neviena pasākuma.</EmptyState></div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2">
          {rows.map((e) => {
            const org = organizer(e.coach_profiles)
            const waiting = e.status === 'published' && !e.is_approved && !e.hidden_by_admin
            return (
              <AdminRow
                key={e.id}
                title={
                  e.status === 'published' && e.is_approved && !e.hidden_by_admin ? (
                    <Link href={`/pasakumi/${e.slug}`} className="hover:text-gold">{e.title}</Link>
                  ) : (
                    e.title
                  )
                }
                subtitle={
                  <>
                    {org?.slug ? <Link href={`/${org.slug}`} className="hover:text-cream">{org.full_name}</Link> : '-'}
                    {' · '}{formatEventDates(e, 'lv')}
                    {' · '}{e.attendance === 'online' ? 'tiešsaistē' : [e.city, e.country].filter(Boolean).join(', ')}
                  </>
                }
                badges={
                  <>
                    {waiting && <Badge>Gaida apstiprinājumu</Badge>}
                    {e.status !== 'published' && <Badge variant="outline">Melnraksts</Badge>}
                    {e.hidden_by_admin && <Badge variant="ghost" className="text-coral">Noņēmis administrators</Badge>}
                    {e.ends_on < today && <Badge variant="ghost">Beidzies</Badge>}
                  </>
                }
                actions={
                  <EventActions
                    id={e.id}
                    coachId={e.coach_id}
                    label={e.title}
                    isApproved={e.is_approved}
                    isPublished={e.status === 'published'}
                    hiddenByAdmin={e.hidden_by_admin}
                    admin={admin}
                  />
                }
              />
            )
          })}
        </ul>
      )}
    </div>
  )
}
