import { NextResponse } from 'next/server'
import { safeNext } from '@/lib/safe-next'
import { publicOrigin } from '@/lib/request-origin'
import { createClient } from '@/lib/supabase/server'

/**
 * Pieteikšanās ar Google, LinkedIn vai Facebook, sākta serverī.
 *
 * Agrāk pogas strādāja tikai ar JavaScript pārlūkā. Instagram un citu
 * lietotņu iekšējos pārlūkos (īpaši vecākos telefonos) lapas skripti
 * dažkārt neielādējas, un poga vienkārši neko nedarīja: cilvēks spieda,
 * un nekas nenotika. Parasta saite uz šo adresi strādā vienmēr.
 *
 * PKCE atslēga tiek saglabāta sīkdatnē šeit, un /auth/callback to
 * nolasa tāpat kā agrāk.
 */
const PROVIDERS = ['google', 'linkedin_oidc', 'facebook'] as const
type Provider = (typeof PROVIDERS)[number]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const provider = searchParams.get('provider') as Provider | null
  const next = safeNext(searchParams.get('next'))
  const origin = publicOrigin(request)

  if (!provider || !PROVIDERS.includes(provider)) {
    return NextResponse.redirect(new URL('/auth/login', origin))
  }

  const callback = new URL('/auth/callback', origin)
  callback.searchParams.set('next', next)

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: callback.toString(), skipBrowserRedirect: true },
  })

  if (error || !data.url) {
    console.error('OAuth sākums neizdevās:', provider, error?.message)
    return NextResponse.redirect(new URL('/auth/auth-code-error', origin))
  }

  return NextResponse.redirect(data.url)
}
