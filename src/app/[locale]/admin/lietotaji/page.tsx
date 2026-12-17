import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { AdminRow, EmptyState } from '@/components/admin/admin-row'
import { UserActions } from '@/components/admin/user-actions'
import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import { LEAVE_REASONS } from '@/lib/leave-reasons'

export const metadata: Metadata = { title: 'Lietotāji', robots: { index: false } }

const date = new Intl.DateTimeFormat('lv-LV', { dateStyle: 'medium' })

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [{ data: profiles }, { data: coaches }, { data: feedback }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, role, is_admin, created_at')
      .order('created_at', { ascending: false }),
    supabase.from('coach_profiles').select('user_id, slug, is_published'),
    supabase
      .from('account_deletion_feedback')
      .select('id, reasons, comment, had_public_profile, created_at')
      .order('created_at', { ascending: false })
      .limit(100),
  ])
  const tAccount = await getTranslations({ locale: 'lv', namespace: 'Account' })
  const reasonLabel = (key: string) =>
    (LEAVE_REASONS as readonly string[]).includes(key) ? tAccount(`reason_${key}` as 'reason_not_needed') : key

  const coachByUser = new Map((coaches ?? []).map((c) => [c.user_id, c]))
  const me = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', user!.id)
    .maybeSingle()

  return (
    <div>
      <h2 className="font-display text-xl">Lietotāji</h2>
      <p className="mt-1 text-sm text-mist">
        Dzēšot lietotāju, aiziet arī viņa profils, bildes, raksti un saņemtās
        atsauksmes. Administratoru vispirms jāatbrīvo no tiesībām.
      </p>

      {!profiles || profiles.length === 0 ? (
        <div className="mt-6">
          <EmptyState>Nav neviena lietotāja.</EmptyState>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2">
          {profiles.map((p) => {
            const coach = coachByUser.get(p.id)
            return (
              <AdminRow
                key={p.id}
                title={p.display_name ?? '(bez vārda)'}
                subtitle={
                  <>
                    Reģistrējies {date.format(new Date(p.created_at))}
                    {coach && ` · /${coach.slug}`}
                  </>
                }
                badges={
                  <>
                    {p.is_admin && <Badge>Administrators</Badge>}
                    {/*
                      Arī "nav publicēts" jāredz: agrāk zīmes nebija vispār,
                      un nebija skaidrs, vai profils ir sarakstā vai ne.
                    */}
                    {coach?.is_published && (
                      <Badge variant="outline" className="text-mist">
                        Publicēts
                      </Badge>
                    )}
                    {coach && !coach.is_published && (
                      <Badge variant="outline" className="border-coral/40 text-coral">
                        Nav publicēts
                      </Badge>
                    )}
                  </>
                }
                actions={
                  <UserActions
                    userId={p.id}
                    userName={p.display_name ?? '(bez vārda)'}
                    isAdmin={p.is_admin}
                    isSelf={p.id === user!.id}
                    adminId={user!.id}
                    adminName={me.data?.display_name ?? null}
                  />
                }
              />
            )
          })}
        </ul>
      )}

      {/*
        Kāpēc aizgāja: anonīmi, bez saites uz cilvēku. Aizpilda tie, kas
        dzēš kontu paši (atbildēt nav obligāti).
      */}
      <h2 className="mt-14 font-display text-xl">Kāpēc dzēsa kontu</h2>
      <p className="mt-1 text-sm text-mist">
        Anonīmas atbildes no dzēšanas loga. Vārds un e-pasts netiek glabāti.
      </p>
      {!feedback || feedback.length === 0 ? (
        <div className="mt-6">
          <EmptyState>Neviens vēl nav atstājis iemeslu.</EmptyState>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2">
          {feedback.map((f) => (
            <li key={f.id} className="rounded-xl border border-hairline bg-surface px-4 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2 text-xs text-mist">
                {date.format(new Date(f.created_at))}
                {f.had_public_profile && (
                  <Badge variant="outline" className="text-mist">
                    Bija publicēts profils
                  </Badge>
                )}
              </div>
              {f.reasons.length > 0 && (
                <p className="mt-1.5">{f.reasons.map(reasonLabel).join(' · ')}</p>
              )}
              {f.comment && <p className="mt-1.5 whitespace-pre-line text-mist">{f.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
