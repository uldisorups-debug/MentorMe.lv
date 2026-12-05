'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { KeyRound, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  FacebookIcon,
  GoogleIcon,
  LinkedInIcon,
} from '@/components/provider-icons'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { localePath } from '@/i18n/routing'
import type { FormError, Mode } from '@/lib/auth-form'
import { validateContact } from '@/lib/contacts'
import type { AuthErrorKey } from '@/lib/auth-errors'
import { authErrorKey, MIN_PASSWORD_LENGTH, passwordTooShort } from '@/lib/auth-errors'

type Sent = { kind: 'signup' | 'forgot'; email: string }

/** Supabase provider ID — LinkedIn jaunākais ir linkedin_oidc, ne linkedin. */
type Provider = 'google' | 'linkedin_oidc' | 'facebook'

const PROVIDERS: { id: Provider; icon: typeof GoogleIcon; labelKey: string }[] = [
  { id: 'google', icon: GoogleIcon, labelKey: 'google' },
  { id: 'linkedin_oidc', icon: LinkedInIcon, labelKey: 'linkedin' },
  { id: 'facebook', icon: FacebookIcon, labelKey: 'facebook' },
]

/**
 * Divi ceļi iekšā: svešs konts vai e-pasts ar paroli.
 *
 * Parole, nevis tikai saite uz pastu: ar saiti katra ienākšana nozīmē
 * iešanu uz pastkastīti. Parole to prasa vienreiz. Aizmirstu paroli
 * atjauno pa e-pastu — ja cilvēks tiek klāt savai pastkastītei, tas
 * pierāda tikpat daudz, cik vecā parole.
 */
export function LoginForm({
  next,
  startMode = 'signin',
  confirmed = false,
  initialEmail = '',
  initialError = null,
  initialSent = null,
  inApp = null,
}: {
  next: string
  /** E-pasts apstiprināts citā pārlūkā — atliek ienākt ar paroli */
  confirmed?: boolean
  /** Ar ko lapa atveras — to izlemj lapa pēc tā, no kurienes cilvēks nāk */
  startMode?: Mode
  /** Servera formas (/auth/email) rezultāts, ja skripti nestrādāja */
  initialEmail?: string
  initialError?: FormError | null
  initialSent?: Sent['kind'] | null
  /** Lietotnes iekšējais pārlūks (Instagram u.c.): Google tur nestrādā */
  inApp?: string | null
}) {
  const t = useTranslations('Auth')
  const locale = useLocale()
  const [mode, setMode] = useState<Mode>(startMode)
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState<Provider | 'email' | null>(null)
  const [error, setError] = useState<string | null>(
    initialError
      ? initialError === 'passwordShort'
        ? t('passwordShort', { min: MIN_PASSWORD_LENGTH })
        : t(initialError)
      : null
  )
  /** Vajadzīgs, lai pie nepareizas paroles varam piedāvāt izveidot kontu */
  const [errorKey, setErrorKey] = useState<AuthErrorKey>(
    initialError === 'errInvalidCredentials' ? 'errInvalidCredentials' : null
  )
  const [sent, setSent] = useState<Sent | null>(
    initialSent && initialEmail ? { kind: initialSent, email: initialEmail } : null
  )

  /*
   * Google lietotņu iekšējos pārlūkos pieteikšanos bloķē, tāpēc tur pogu
   * nerādām: lapā augšā ir norāde atvērt lapu īstā pārlūkā.
   */
  const providers = inApp ? PROVIDERS.filter((p) => p.id !== 'google') : PROVIDERS

  /** Parasta saite: strādā arī tad, ja lapas skripti nav ielādējušies */
  function oauthHref(provider: Provider): string {
    const params = new URLSearchParams({ provider, next })
    return `${localePath(locale, '/auth/oauth')}?${params.toString()}`
  }

  /** flow — lai atgriešanās punkts zina, kāda saite tā bija (sk. callback) */
  function callbackUrl(target = next, flow?: 'signup'): string {
    const url = new URL('/auth/callback', window.location.origin)
    url.searchParams.set('next', target)
    if (flow) url.searchParams.set('flow', flow)
    return url.toString()
  }

  /** Supabase runā angliski — pārtulkojam, ko protam. */
  function showError(message: string) {
    const key = authErrorKey(message)
    setErrorKey(key)
    setError(key ? t(key) : message)
  }

  function switchMode(to: Mode) {
    setMode(to)
    setError(null)
    setErrorKey(null)
    // Adrese paliek: cilvēks to jau ierakstīja, un otrreiz to prasīt
    // nozīmētu sodīt par to, ka viņš uzminēja nepareizo pogu
    setPassword('')
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()

    const address = email.trim()
    // Tā pati adreses pārbaude, kas kontaktu laukiem — viens noteikums
    if (address === '' || validateContact('email', address) !== null) {
      setError(t('emailInvalid'))
      return
    }
    if (mode !== 'forgot' && passwordTooShort(password)) {
      setError(t('passwordShort', { min: MIN_PASSWORD_LENGTH }))
      return
    }

    setPending('email')
    setError(null)
    setErrorKey(null)
    const supabase = createClient()

    if (mode === 'forgot') {
      // Pēc paroles nomaiņas cilvēks aiziet turp, kur sākotnēji gribēja
      const back = new URL('/auth/jauna-parole', window.location.origin)
      back.searchParams.set('next', next)

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        address,
        { redirectTo: callbackUrl(`${back.pathname}${back.search}`) }
      )
      setPending(null)

      if (resetError) {
        showError(resetError.message)
        return
      }
      setSent({ kind: 'forgot', email: address })
      return
    }

    if (mode === 'signup') {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: address,
        password,
        options: { emailRedirectTo: callbackUrl(next, 'signup') },
      })
      setPending(null)

      if (signUpError) {
        showError(signUpError.message)
        return
      }

      /*
       * Ja adrese jau reģistrēta, Supabase apzināti atbild ar "izdevās",
       * bet tukšu identitāšu sarakstu — lai svešs nevar pārbaudīt, kurš
       * lapā ir. Vēstule tādā gadījumā neatnāk, tāpēc "pārbaudi pastu"
       * te būtu meli.
       */
      if (data.user && data.user.identities?.length === 0) {
          setErrorKey('errAlreadyRegistered')
        setError(t('errAlreadyRegistered'))
        return
      }

      setSent({ kind: 'signup', email: address })
      return
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: address,
      password,
    })

    if (signInError) {
      setPending(null)
      showError(signInError.message)
      return
    }

    // Sesija ir sīkdatnēs; pilna pārlāde, lai serveris to ieraudzītu
    window.location.assign(next)
  }

  /*
   * Pēc nosūtīšanas forma pazūd pavisam. Ja tā paliktu, cilvēks spiestu
   * vēl un vēl, un Supabase viņu sāktu bremzēt par biežiem pieprasījumiem.
   */
  if (sent) {
    return (
      <div className="rounded-xl border border-gold/30 bg-gold/5 px-5 py-5">
        <p className="flex items-center gap-2 font-medium">
          <Mail className="size-4 text-gold" />
          {sent.kind === 'signup' ? t('signUpSentTitle') : t('resetSentTitle')}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          {sent.kind === 'signup'
            ? t('signUpSentBody', { email: sent.email })
            : t('resetSentBody', { email: sent.email })}
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="mt-3 -ml-2 text-mist"
          onClick={() => {
            setSent(null)
            switchMode('signin')
          }}
        >
          {t('backToSignIn')}
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {confirmed && (
        <div className="rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm">
          <p className="font-medium">{t('confirmedTitle')}</p>
          <p className="mt-1 text-mist">{t('confirmedBody')}</p>
        </div>
      )}
      {/*
        Divas vienādi redzamas pogas augšā, ne rindiņa lapas apakšā.
        Agrāk forma vienmēr atvērās uz "Pieteikties", un reģistrācija
        bija teksta saitīte zem visa pārējā. Cilvēks, kuram konta vēl
        nav, to nepamanīja, ierakstīja adresi ar izdomātu paroli un
        dabūja "Nepareiza adrese vai parole" bez norādes, ko darīt.
      */}
      {mode !== 'forgot' && (
        <div
          role="group"
          className="flex gap-1 rounded-xl border border-hairline bg-surface p-1"
        >
          {(['signup', 'signin'] as const).map((option) => (
            // Saite, nevis poga: bez skriptiem tā atver lapu vajadzīgajā režīmā
            <a
              key={option}
              href={`?${new URLSearchParams({ next, mode: option }).toString()}`}
              aria-current={mode === option ? 'true' : undefined}
              onClick={(event) => {
                event.preventDefault()
                switchMode(option)
              }}
              className={cn(
                'flex-1 rounded-lg px-3 py-2.5 text-center text-sm transition-colors',
                mode === option
                  ? 'bg-gold/15 text-cream'
                  : 'text-mist hover:text-cream'
              )}
            >
              {option === 'signup' ? t('tabSignUp') : t('tabSignIn')}
            </a>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {providers.map((provider) => (
          <Button
            key={provider.id}
            variant="outline"
            className="h-12 w-full justify-center gap-3 text-base"
            nativeButton={false}
            render={
              <a
                href={oauthHref(provider.id)}
                onClick={() => setPending(provider.id)}
                aria-disabled={pending !== null}
              />
            }
          >
            <provider.icon className="size-5" />
            {pending === provider.id ? t('redirecting') : t(provider.labelKey)}
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-hairline" />
        <span className="text-xs text-mist">{t('or')}</span>
        <span className="h-px flex-1 bg-hairline" />
      </div>

      {mode === 'forgot' && (
        <p className="text-sm leading-relaxed text-mist">{t('resetLead')}</p>
      )}

      {/*
        method/action ir rezerve: ja skripti nav ielādējušies, pārlūks
        formu nosūta serverim (/auth/email), nevis pārlādē tukšu lapu.
      */}
      <form
        onSubmit={submit}
        method="post"
        action={localePath(locale, '/auth/email')}
        className="flex flex-col gap-3"
        noValidate
      >
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="next" value={next} />
        <label htmlFor="login-email" className="text-sm text-mist">
          {t('emailLabel')}
        </label>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t('emailPlaceholder')}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError(null)
          }}
          className="h-12 bg-surface"
        />

        {mode !== 'forgot' && (
          <>
            <label htmlFor="login-password" className="mt-1 text-sm text-mist">
              {t('password')}
            </label>
            <Input
              id="login-password"
              name="password"
              type="password"
              autoComplete={
                mode === 'signup' ? 'new-password' : 'current-password'
              }
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError(null)
              }}
              className="h-12 bg-surface"
            />
            {mode === 'signup' && (
              <p className="text-xs text-mist">
                {t('passwordHint', { min: MIN_PASSWORD_LENGTH })}
              </p>
            )}
          </>
        )}

        <Button
          type="submit"
          className="mt-1 h-12 w-full justify-center gap-2 text-base"
          disabled={pending !== null}
        >
          <KeyRound className="size-4" />
          {pending === 'email'
            ? t('working')
            : mode === 'signup'
              ? t('signUpButton')
              : mode === 'forgot'
                ? t('resetButton')
                : t('signInButton')}
        </Button>
      </form>

      {error && (
        <div className="rounded-lg border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral-soft">
          <p>{error}</p>

          {/*
            Nepareiza parole visbiežāk nozīmē, ka konta nav vispār.
            Strupceļa vietā — poga, kas ved tālāk, saglabājot adresi.
          */}
          {mode === 'signin' && errorKey === 'errInvalidCredentials' && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 h-9"
              onClick={() => switchMode('signup')}
            >
              {t('switchToSignUp')}
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        {mode === 'signin' && (
          <button
            type="button"
            className="text-mist hover:text-cream"
            onClick={() => switchMode('forgot')}
          >
            {t('forgot')}
          </button>
        )}
        {mode === 'forgot' && (
          <button
            type="button"
            className="text-gold hover:underline"
            onClick={() => switchMode('signin')}
          >
            {t('haveAccount')}
          </button>
        )}
      </div>
    </div>
  )
}
