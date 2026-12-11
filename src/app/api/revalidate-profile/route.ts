import { after, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  revalidateEvent,
  revalidateEventLists,
  revalidatePost,
  revalidateProfile,
  revalidatePublicPages,
  type ProfileFootprint,
} from '@/lib/revalidate'
import type { ExperienceKind } from '@/types/database'
import { parsePrevious } from '@/lib/revalidate-paths'
import { canonicalUrl, submitToIndexNow } from '@/lib/indexnow'

/**
 * Ko paziņot IndexNow pēc atsvaidzināšanas. Tukšs ķermenis — neko.
 *
 * Agrāk maršruts vienmēr ziņoja par izsaucēja paša profilu. Tas bija
 * pareizi tikai profila redaktoram: administratoram, kuram pašam ir
 * profils, katra atsauksmes paslēpšana vai raksta dzēšana pingoja viņa
 * paša lapu, bet profils, ko viņš tikko publicēja, palika nepaziņots.
 * Raksti netika paziņoti nekad — redaktors pingoja autora profilu.
 */
type Body = {
  ownProfile?: boolean
  /** Vai profils bija publisks pirms šīs saglabāšanas (noņemšanai no saraksta) */
  wasPublished?: boolean
  /** Iepriekšējā adrese, tēmas un vieta — lai vecās lapas arī atjaunotos */
  previous?: unknown
  profileId?: string
  postId?: string
  /** Saglabāts vai moderēts pasākums */
  eventId?: string
  /** Pasākums izdzēsts: tikai saraksti */
  eventsChanged?: boolean
}

async function readBody(request: Request): Promise<Body> {
  try {
    const body = await request.json()
    return body && typeof body === 'object' ? (body as Body) : {}
  } catch {
    return {}
  }
}

/**
 * Publisko lapu atsvaidzināšana pēc profila saglabāšanas.
 *
 * Profila lapa un saraksts ir statiski ar ISR — bez šī izmaiņas
 * parādītos tikai pēc minūtes, un cilvēks, kurš tikko saglabāja un
 * uzreiz atvēra savu publisko profilu, redzētu veco versiju un domātu,
 * ka saglabāšana neizdevās.
 *
 */
export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  /*
   * Tikai tam, kam profils tiešām ir, vai administratoram. Citādi šis
   * būtu veids, kā svešs varētu bez apstājas likt serverim pārbūvēt lapas.
   *
   * Administrators te ir ar nolūku: kad viņš profilu publicē vai noņem,
   * saraksts jāatjauno tieši tāpat. Bez tā angļu un krievu versija
   * palika ar veco skaitu, līdz kāds tās atvēra — un tās atver reti.
   */
  const [{ data: coach }, { data: profile }, body] = await Promise.all([
    supabase
      .from('coach_profiles')
      .select('id, slug, is_published, niches, region_slug')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('profiles').select('is_admin').eq('id', user.id).maybeSingle(),
    readBody(request),
  ])

  const isAdmin = Boolean(profile?.is_admin)
  if (!coach && !isAdmin) {
    return NextResponse.json({ ok: false }, { status: 404 })
  }

  await revalidateTargets(supabase, body, user.id, coach, isAdmin)

  const paths = await pathsToAnnounce(supabase, body, user.id, coach, isAdmin)

  /*
   * Publicēta lapa — paziņojam meklētājiem uzreiz, nevis gaidām, kad
   * tie paši atnāks pa sitemap. after() izpilda to pēc atbildes
   * nosūtīšanas: cilvēks nesagaida IndexNow atbildi, saglabājot profilu.
   */
  if (paths.length > 0) {
    after(() => submitToIndexNow(paths.map(canonicalUrl)))
  }

  return NextResponse.json({ ok: true, slug: coach?.slug ?? null })
}

/**
 * Atsvaidzina tikai to, ko izmaiņa skar.
 *
 * Melnraksta saglabāšana (profils nav un nebija publisks) neatsvaidzina
 * neko — tas nav nevienā publiskā lapā. Agrāk katra saglabāšana pārbūvēja
 * visu vietni, un tas iztērēja Vercel ISR limitu.
 *
 * Ja nav skaidrs, ko izmaiņa skar (piem., tēmas apstiprināšana vai
 * dzēsts profils, ko vairs nevar atrast), atsvaidzinām visu.
 */
async function revalidateTargets(
  supabase: Awaited<ReturnType<typeof createClient>>,
  body: Body,
  userId: string,
  coach: ProfileFootprint & { id: string; is_published: boolean } | null,
  isAdmin: boolean
): Promise<void> {
  const footprints: ProfileFootprint[] = []
  let handled = false

  if (body.ownProfile && coach) {
    handled = true
    if (coach.is_published || body.wasPublished === true) {
      footprints.push(coach)
      const previous = parsePrevious(body.previous)
      if (previous) footprints.push(previous)
    }
  }

  if (typeof body.profileId === 'string') {
    const { data } = await supabase
      .from('coach_profiles')
      .select('slug, niches, region_slug, user_id')
      .eq('id', body.profileId)
      .maybeSingle()
    if (data && (isAdmin || data.user_id === userId)) {
      handled = true
      footprints.push(data)
    }
  }

  if (typeof body.postId === 'string') {
    const { data } = await supabase
      .from('posts')
      .select('slug')
      .eq('id', body.postId)
      .maybeSingle()
    if (data) {
      handled = true
      revalidatePost(data.slug)
    }
  }

  if (typeof body.eventId === 'string') {
    const event = await loadEventFootprint(supabase, body.eventId)
    if (event && (isAdmin || event.coach_id === coach?.id)) {
      handled = true
      await revalidateEvent(event)
    }
  }

  if (body.eventsChanged === true) {
    handled = true
    revalidateEventLists()
  }

  if (footprints.length > 0) await revalidateProfile(...footprints)
  if (!handled) revalidatePublicPages()
}

/**
 * Publiskie ceļi, par kuriem ziņot. Tikai publicētas lapas, un tikai
 * savas — vai jebkuras, ja izsaucējs ir administrators.
 */
async function pathsToAnnounce(
  supabase: Awaited<ReturnType<typeof createClient>>,
  body: Body,
  userId: string,
  coach: { id: string; slug: string; is_published: boolean } | null,
  isAdmin: boolean
): Promise<string[]> {
  const paths: string[] = []

  if (body.ownProfile && coach?.is_published) {
    paths.push(`/${coach.slug}`)
  }

  if (typeof body.profileId === 'string') {
    const { data } = await supabase
      .from('coach_profiles')
      .select('slug, is_published, user_id')
      .eq('id', body.profileId)
      .maybeSingle()
    if (data?.is_published && (isAdmin || data.user_id === userId)) {
      paths.push(`/${data.slug}`)
    }
  }

  if (typeof body.postId === 'string') {
    const { data } = await supabase
      .from('posts')
      .select('slug, status, author_id')
      .eq('id', body.postId)
      .maybeSingle()
    if (data?.status === 'published' && (isAdmin || data.author_id === coach?.id)) {
      paths.push(`/blog/${data.slug}`)
    }
  }

  if (typeof body.eventId === 'string') {
    const event = await loadEventFootprint(supabase, body.eventId)
    if (event?.isPublic && (isAdmin || event.coach_id === coach?.id)) {
      paths.push(`/pasakumi/${event.slug}`, '/pasakumi')
    }
  }

  return paths
}

/**
 * Pasākums ar organizatora adresi. Lasām ar izsaucēja klientu: organizators
 * redz savus, administrators visus (RLS), svešu nepublisku neredz neviens.
 */
async function loadEventFootprint(
  supabase: Awaited<ReturnType<typeof createClient>>,
  id: string
) {
  const { data } = await supabase
    .from('events')
    .select('slug, kind, niches, region_slug, coach_id, status, is_approved, hidden_by_admin, coach_profiles(slug, is_published)')
    .eq('id', id)
    .maybeSingle()
  if (!data) return null
  const organizer = (Array.isArray(data.coach_profiles) ? data.coach_profiles[0] : data.coach_profiles) as
    | { slug: string; is_published: boolean }
    | null
  return {
    slug: data.slug,
    kind: data.kind as ExperienceKind,
    niches: data.niches ?? [],
    region_slug: data.region_slug,
    coach_id: data.coach_id,
    coach_slug: organizer?.slug ?? null,
    isPublic:
      data.status === 'published' &&
      data.is_approved &&
      !data.hidden_by_admin &&
      organizer?.is_published === true,
  }
}
