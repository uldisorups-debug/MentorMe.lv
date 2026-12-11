import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ExternalLink, ShieldCheck } from 'lucide-react'
import { LoginForm } from './login-form'
import { formError as parseFormError, formMode as parseFormMode, type Mode } from '@/lib/auth-form'
import { localePath } from '@/i18n/routing'
import { chromeIntentUrl, inAppBrowser, isAndroid } from '@/lib/in-app-browser'
import { safeNext } from '@/lib/safe-next'
import { SITE_URL } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Ienākt',
  robots: { index: false },
}

export default async function LoginPage({
  params: routeParams,
  searchParams,
}: PageProps<'/[locale]/auth/login'>) {
  const [{ locale }, params, requestHeaders] = await Promise.all([
    routeParams,
    searchParams,
    headers(),
  ])
  const t = await getTranslations('Auth')
  const str = (key: string) => (typeof params[key] === 'string' ? (params[key] as string) : '')

  // Instagram, Facebook u.c. iekšējais pārlūks: Google tur bloķē pieteikšanos
  const userAgent = requestHeaders.get('user-agent')
  const inApp = inAppBrowser(userAgent)
  const here = `${SITE_URL}${localePath(locale, '/auth/login')}${
    str('next') ? `?next=${encodeURIComponent(str('next'))}` : ''
  }`
  const androidIntent = inApp && isAndroid(userAgent) ? chromeIntentUrl(here) : null

  // Servera formas (/auth/email) rezultāts, ja lapas skripti nestrādāja
  const formMode = parseFormMode(str('mode'))
  const formError = parseFormError(str('err'))
  const formSent = str('sent') === 'signup' || str('sent') === 'forgot' ? (str('sent') as 'signup' | 'forgot') : null

  const next = safeNext(typeof params.next === 'string' ? params.next : null)

  /*
   * Jau ienācis cilvēks uzreiz turpina ceļu. Agrāk, spiežot "Pievienot
   * pasākumu" vai "Pievienot profilu", viņš nonāca pieteikšanās formā,
   * lai gan bija ienācis, un domāja, ka konts ir pazudis (Uldis, 11. dec.).
   * Ja formai ir ko pateikt (kļūda vai "e-pasts nosūtīts"), paliekam.
   */
  if (!str('err') && !str('sent') && !str('mode')) {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) redirect(localePath(locale, next))
  }

  /*
   * Ar ko lapa atveras — ar pieteikšanos vai konta izveidi.
   *
   * Kas nospiedis "Pievienot savu profilu", tam konta gandrīz noteikti
   * vēl nav. Līdz šim viņš nonāca uz formas ar virsrakstu "Ienāc ar savu
   * kontu" un pogu "Pieteikties", ierakstīja adresi ar kaut kādu paroli
   * un dabūja "Nepareiza adrese vai parole". Reģistrācija bija maza
   * rindiņa lapas apakšā, un cilvēks tur vienkārši apstājās.
   */
  const confirmed = params.confirmed === '1'
  // Apstiprinātam kontam jāienāk, ne jāreģistrējas vēlreiz
  const startMode: Mode =
    formMode ?? (!confirmed && next.startsWith('/dashboard') ? 'signup' : 'signin')

  /*
   * Paskaidrojums atkarīgs no tā, kāpēc cilvēks šeit nonāca.
   * Pieteikšanās nekad nav sveiciens — vienmēr solis ceļā uz kaut ko.
   *
   * No kurienes viņš nāk, pasaka pats saucējs, nevis mēs pēc adreses
   * uzminam. Kamēr profila lapa bija /profils/..., to varēja nolasīt no
   * ceļa; tagad tā ir mentorme.lv/vards-uzvards un no sakņu lapas pēc
   * izskata neatšķiras.
   */
  const lead =
    params.no === 'profils'
      ? t('loginLeadReview')
      : startMode === 'signup'
        ? t('signUpLead')
        : t('loginLead')

  return (
    <div className="mx-auto flex max-w-md flex-col px-6 py-20">
      <h1 className="font-display text-3xl">
        {startMode === 'signup' ? t('signUpTitle') : t('loginTitle')}
      </h1>
      <p className="mt-3 text-mist">{lead}</p>

      {inApp && (
        <div className="mt-6 rounded-xl border border-gold/30 bg-gold/5 px-4 py-4 text-sm">
          <p className="font-medium">{t('inAppTitle', { app: inApp })}</p>
          <p className="mt-1 leading-relaxed text-mist">{t('inAppBody')}</p>
          {androidIntent && (
            <a
              href={androidIntent}
              className="mt-3 inline-flex items-center gap-1.5 text-gold hover:underline"
            >
              <ExternalLink className="size-4" />
              {t('inAppOpenChrome')}
            </a>
          )}
        </div>
      )}

      <div className="mt-8">
        <LoginForm
          next={next}
          startMode={startMode}
          confirmed={confirmed}
          initialEmail={str('email')}
          initialError={formError}
          initialSent={formSent}
          inApp={inApp}
        />
      </div>

      <div className="mt-8 flex gap-3 rounded-xl border border-hairline bg-surface px-4 py-4">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" />
        <div>
          <p className="text-sm font-medium">{t('why')}</p>
          <p className="mt-1 text-sm leading-relaxed text-mist">
            {t('whyBody')}
          </p>
        </div>
      </div>
    </div>
  )
}
