import { NextResponse } from 'next/server'
import { authErrorKey, passwordTooShort } from '@/lib/auth-errors'
import { validateContact } from '@/lib/contacts'
import { safeNext } from '@/lib/safe-next'
import { publicOrigin } from '@/lib/request-origin'
import { createClient } from '@/lib/supabase/server'

/**
 * E-pasta pieteikšanās forma bez JavaScript.
 *
 * Ar JavaScript formu apstrādā pārlūkā (login-form.tsx), un šeit pieprasījums
 * nemaz nenonāk. Ja skripti nav ielādējušies (Instagram iekšējais pārlūks,
 * vecs telefons), pārlūks formu nosūta parastā veidā uz šejieni. Agrāk tā
 * vietā lapa vienkārši pārlādējās ar tukšu formu, un cilvēks nesaprata,
 * kāpēc reģistrācija nenotiek.
 *
 * Rezultātu atgriežam uz /auth/login ar parametriem, ko forma parāda.
 */
type Mode = 'signin' | 'signup' | 'forgot'

export async function POST(request: Request) {
  const origin = publicOrigin(request)
  const form = await request.formData()
  const raw = (name: string) => {
    const value = form.get(name)
    return typeof value === 'string' ? value : ''
  }

  const mode: Mode = (['signin', 'signup', 'forgot'] as const).find((m) => m === raw('mode')) ?? 'signin'
  const email = raw('email').trim()
  const password = raw('password')
  const next = safeNext(raw('next'))

  const back = (params: Record<string, string>) => {
    const url = new URL('/auth/login', origin)
    url.searchParams.set('next', next)
    url.searchParams.set('mode', mode)
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
    // 303: pēc POST pārlūks atver lapu ar GET
    return NextResponse.redirect(url, 303)
  }

  if (email === '' || validateContact('email', email) !== null) {
    return back({ err: 'emailInvalid', email })
  }
  if (mode !== 'forgot' && passwordTooShort(password)) {
    return back({ err: 'passwordShort', email })
  }

  const supabase = await createClient()
  const callback = (target: string, flow?: 'signup') => {
    const url = new URL('/auth/callback', origin)
    url.searchParams.set('next', target)
    if (flow) url.searchParams.set('flow', flow)
    return url.toString()
  }

  if (mode === 'forgot') {
    const reset = new URL('/auth/jauna-parole', origin)
    reset.searchParams.set('next', next)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: callback(`${reset.pathname}${reset.search}`),
    })
    if (error) return back({ err: authErrorKey(error.message) ?? 'errGeneric', email })
    return back({ sent: 'forgot', email })
  }

  if (mode === 'signup') {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: callback(next, 'signup') },
    })
    if (error) return back({ err: authErrorKey(error.message) ?? 'errGeneric', email })
    // Adrese jau reģistrēta: Supabase atbild "izdevās" ar tukšu identitāšu sarakstu
    if (data.user && data.user.identities?.length === 0) {
      return back({ err: 'errAlreadyRegistered', email })
    }
    return back({ sent: 'signup', email })
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return back({ err: authErrorKey(error.message) ?? 'errGeneric', email })

  return NextResponse.redirect(new URL(next, origin), 303)
}
