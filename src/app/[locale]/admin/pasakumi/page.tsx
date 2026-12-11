import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Link } from '@/i18n/navigation'
import { AdminRow, EmptyState } from '@/components/admin/admin-row'
import { EventActions } from '@/components/admin/moderation-actions'
import { createClient } from '@/lib/supabase/server'
import { formatEventDates, todayInRiga } from '@/lib/event-utils'

export const metadata: Metadata = { title: 'Pasākumi', robots: { index: false } }

/**
 * Pasākumi. Tie parādās uzreiz pēc publicēšanas; šeit administrators
 * noņem vai dzēš tos, par kuriem nāk sūdzības.
 */
export default async function AdminEventsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: events }, me] = await Promise.all([
    supabase
      .from('events')
      .select('id, slug, title, kind, status, hidden_by_admin, starts_on, ends_on, city, country, attendance, created_at, coach_profiles(full_name, slug)')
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
  const rows = events ?? []

  return (
    <div>
      <h2 className="font-display text-xl">Pasākumi</h2>
      <p className="mt-1 text-sm text-mist">
        Pasākumi parādās uzreiz pēc publicēšanas. Ja nāk sūdzības,
        noņem vai dzēs tos šeit.
      </p>

      {rows.length === 0 ? (
        <div className="mt-6"><EmptyState>Nav neviena pasākuma.</EmptyState></div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2">
          {rows.map((e) => {
            const org = organizer(e.coach_profiles)
            return (
              <AdminRow
                key={e.id}
                title={
                  e.status === 'published' && !e.hidden_by_admin ? (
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
                    {e.status !== 'published' && <Badge variant="outline">Melnraksts</Badge>}
                    {e.hidden_by_admin && <Badge variant="ghost" className="text-coral">Noņēmis administrators</Badge>}
                    {e.ends_on < today && <Badge variant="ghost">Beidzies</Badge>}
                  </>
                }
                actions={
                  <EventActions
                    id={e.id}
                    label={e.title}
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
