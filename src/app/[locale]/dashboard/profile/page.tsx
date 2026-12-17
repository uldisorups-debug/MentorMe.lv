import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { localePath, nameColumn } from '@/i18n/routing'
import { getLocale, getTranslations } from 'next-intl/server'
import { DeleteAccount } from '@/components/dashboard/delete-account'
import { LinkButton } from '@/components/link-button'
import { Link } from '@/i18n/navigation'
import { ProfileEditor } from './profile-editor'
import { createClient } from '@/lib/supabase/server'
import { importProviderAvatar } from '@/lib/import-avatar'
import { createPublicClient } from '@/lib/supabase/public'

export const metadata: Metadata = {
  title: 'Mans profils',
  robots: { index: false },
}

export default async function DashboardProfilePage() {
  const locale = await getLocale()
  const t = await getTranslations('Editor')
  const tNav = await getTranslations('Nav')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Proxy jau sargā /dashboard, bet paļauties tikai uz to nedrīkst
  if (!user) redirect(localePath(locale, '/auth/login?next=/dashboard/profile'))

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', user.id)
    .maybeSingle()

  const loaded = await supabase
    .from('coach_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle()

  if (loaded.error) {
    console.error('Neizdevās ielādēt kouča profilu:', loaded.error.message)
  }

  let coach = loaded.data

  // Lomas jautājuma vairs nav: kas atnāk uz šo lapu, tas grib izlikt
  // profilu. Ja tā vēl nav, izveidojam tukšu melnrakstu — tas nav
  // publicēts, tāpēc neviens to neredz, kamēr pats to neieslēdz.
  //
  // profiles.role šeit vairs netiek mainīta. Lapas atvēršana nav
  // izvēle kļūt par meistaru; to nosaka publicēšana redaktorā.
  if (!coach) {
    const fallbackName =
      profile?.display_name ?? user.email?.split('@')[0] ?? 'Koučs'

    const { data: created, error: createError } = await supabase
      .from('coach_profiles')
      .insert({ user_id: user.id, full_name: fallbackName })
      .select('*')
      .single()

    if (createError || !created) {
      console.error('Kouča profila izveide neizdevās:', createError?.message)
      redirect(localePath(locale, '/'))
    }

    coach = created
  }

  /*
   * Bilde no LinkedIn vai Google, ja savas vēl nav. LinkedIn,
   * reģistrējoties, apsola, ka bilde tiks koplietota — cilvēks gaida to
   * redzēt profilā, nevis meklēt failu telefonā.
   */
  if (!coach.avatar_url) {
    const imported = await importProviderAvatar(supabase, user, coach.id)
    if (imported) coach = { ...coach, avatar_url: imported }
  }

  const { data: contacts } = await supabase
    .from('coach_contacts')
    .select('*')
    .eq('coach_id', coach.id)
    .maybeSingle()

  /*
   * Redaktors līdz šim vienmēr rādīja latviskos nosaukumus, arī angļu
   * un krievu versijā. Tas pats nameColumn, ko lieto visa pārējā lapa.
   */
  const publicClient = createPublicClient()
  const column = nameColumn(locale)

  const [categoryResult, regionResult] = await Promise.all([
    publicClient.from('categories').select(`slug, name_lv, ${column}`).order('sort_order'),
    publicClient.from('regions').select(`slug, name_lv, ${column}`).order('sort_order'),
  ])

  if (categoryResult.error) {
    console.error('Neizdevās ielādēt tēmas:', categoryResult.error.message)
  }
  if (regionResult.error) {
    console.error('Neizdevās ielādēt reģionus:', regionResult.error.message)
  }

  const localName = (row: Record<string, unknown>) =>
    (row[column] as string | null) || (row.name_lv as string)

  const categories = (categoryResult.data ?? []).map((row) => ({
    value: row.slug,
    label: localName(row),
  }))

  const regions = (regionResult.data ?? []).map((row) => ({
    value: row.slug,
    label: localName(row),
  }))

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      {/*
        Publicētam profilam šī ir rediģēšana, nevis "mans profils": to
        cilvēks redz publiskajā lapā. Ceļš atpakaļ stāv augšā, lai
        rediģēšana nešķistu kā vieta, no kuras nevar iziet.
      */}
      {coach.is_published && (
        <LinkButton
          href={`/${coach.slug}`}
          variant="ghost"
          size="sm"
          className="-ml-2 mb-4 text-mist hover:text-cream"
        >
          ← {t('backToProfile')}
        </LinkButton>
      )}
      <h1 className="font-display text-3xl">
        {coach.is_published ? t('titleLive') : t('title')}
      </h1>
      <p className="mt-2 text-mist">{coach.is_published ? t('leadLive') : t('lead')}</p>
      {/* 2026-12-07: 21 no 56 publicētajiem profiliem apraksts bija īsāks par 300 zīmēm */}
      <Link
        prefetch={false}
        href="/blog/ka-uzrakstit-specialista-profilu"
        className="mt-2 inline-block text-sm text-gold hover:underline"
      >
        {t('profileTips')} →
      </Link>
      {coach.is_published && (
        <Link
          prefetch={false}
          href="/dashboard/pasakumi"
          className="mt-2 ml-4 inline-block text-sm text-gold hover:underline"
        >
          {tNav('myEvents')} →
        </Link>
      )}

      <div className="mt-8">
        <ProfileEditor
          userId={user.id}
          coach={coach}
          contacts={contacts ?? null}
          categories={categories}
          regions={regions}
        />
      </div>

      {/*
        Rakstu poga parādās tikai tad, kad profils jau ir publicēts.
        Agrāk tā stāvēja tieši zem nepabeigtas formas un izskatījās pēc
        nākamā soļa — cilvēks aizpildīja visu, noritināja līdz apakšai un
        nospieda to, nevis "Saglabāt". Viss ierakstītais pazuda.

        Un raksts tāpat iet kāda vārdā: bez publiska profila tam nav, kur
        piesieties.
      */}
      {coach.is_published && (
        <div className="mt-10">
          <LinkButton href="/dashboard/raksti" variant="outline" className="h-11">
            {t('myPosts')}
          </LinkButton>
        </div>
      )}

      {/* Maza saite pašā apakšā: dzēšana ar iemesliem un ciparu apstiprinājumu */}
      <div className="mt-16 border-t border-hairline pt-6 text-center">
        <DeleteAccount />
      </div>
    </div>
  )
}
