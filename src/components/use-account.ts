'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

/** Redaktors to izsauc pēc saglabāšanas, lai izvēlnēs atjaunotos adrese. */
export const ACCOUNT_CHANGED = 'mentorme:account-changed'

export type AccountState =
  | { kind: 'loading' }
  | { kind: 'anonymous' }
  | {
      kind: 'signed-in'
      label: string | null
      isCoach: boolean
      isAdmin: boolean
      /** Publiskā profila adrese, ja profils ir publicēts */
      publicPath: string | null
    }

/**
 * Konts galvenei un telefona izvēlnei.
 *
 * "Mans profils" ved uz parasto, publisko profilu, nevis uz redaktoru.
 * Agrāk tas atvēra rediģēšanu, un cilvēks savu profilu redzēja tikai kā
 * formu, kurā var kaut ko nejauši sabojāt. Rediģēt var ar atsevišķu
 * pogu. Tikai melnrakstam, kam publiskas lapas vēl nav, "Mans profils"
 * ved uz redaktoru.
 *
 * Sesija tiek nolasīta lokāli, lai publiskās lapas paliktu statiskas.
 */
export function useAccount(): AccountState {
  const [state, setState] = useState<AccountState>({ kind: 'loading' })

  useEffect(() => {
    const supabase = createClient()
    let active = true
    let current: string | null | undefined

    async function load(userId: string | null) {
      if (!userId) {
        if (active) setState({ kind: 'anonymous' })
        return
      }

      const [profile, coach] = await Promise.all([
        supabase
          .from('profiles')
          .select('display_name, role, is_admin')
          .eq('id', userId)
          .maybeSingle(),
        supabase
          .from('coach_profiles')
          .select('slug, is_published')
          .eq('user_id', userId)
          .maybeSingle(),
      ])

      if (!active || current !== userId) return

      setState({
        kind: 'signed-in',
        label: profile.data?.display_name ?? null,
        isCoach: profile.data?.role === 'coach',
        isAdmin: profile.data?.is_admin === true,
        publicPath:
          coach.data?.is_published && coach.data.slug ? `/${coach.data.slug}` : null,
      })
    }

    function apply(userId: string | null, force = false) {
      if (!force && userId === current) return
      current = userId
      void load(userId)
    }

    supabase.auth.getSession().then(({ data }) => apply(data.session?.user.id ?? null))

    // Supabase iesaka citus izsaukumus no šī atzvana neveikt uzreiz
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => apply(session?.user.id ?? null), 0)
    })

    const reload = () => apply(current ?? null, true)
    window.addEventListener(ACCOUNT_CHANGED, reload)

    return () => {
      active = false
      sub.subscription.unsubscribe()
      window.removeEventListener(ACCOUNT_CHANGED, reload)
    }
  }, [])

  return state
}
