import { createPublicClient } from '@/lib/supabase/public'
import type { EventCardData } from '@/lib/event-utils'
import type { ExperienceKind } from '@/types/database'

/**
 * Publicēto pasākumu ielāde. RLS atdod tikai publicētus, apstiprinātus
 * pasākumus no publicētiem profiliem, tāpēc te tas nav jāatkārto.
 */

export type EventDetail = EventCardData & {
  description: string
  published_at: string | null
  organizer: (NonNullable<EventCardData['organizer']> & {
    tagline: string | null
    is_verified: boolean
    user_id: string | null
  }) | null
}

const CARD_COLUMNS =
  'id, slug, kind, title, summary, starts_on, ends_on, start_time, register_by, attendance, country, city, venue, region_slug, price_from, price_to, capacity, languages, niches, image_url, is_cancelled, is_sold_out, updated_at, published_at'

const ORGANIZER = 'coach_profiles(id, slug, full_name, avatar_url)'
const ORGANIZER_DETAIL = 'coach_profiles(id, slug, full_name, avatar_url, tagline, is_verified, user_id)'

/** PostgREST ligzdoto ierakstu atgriež kā objektu vai masīvu. */
function first<T>(value: unknown): T | null {
  if (!value) return null
  const row = Array.isArray(value) ? value[0] : value
  return row && typeof row === 'object' ? (row as T) : null
}

type Row = Omit<EventCardData, 'organizer' | 'kind' | 'attendance'> & {
  kind: string
  attendance: string
  coach_profiles: unknown
}

function toCard(row: Row): EventCardData {
  const { coach_profiles: organizer, ...rest } = row
  return {
    ...rest,
    kind: rest.kind as ExperienceKind,
    attendance: rest.attendance === 'online' ? 'online' : 'in_person',
    summary: rest.summary ?? '',
    languages: rest.languages ?? [],
    niches: rest.niches ?? [],
    organizer: first<NonNullable<EventCardData['organizer']>>(organizer),
  }
}

/**
 * Visi publiskie pasākumi, kuri beidzās ne agrāk kā pirms `sinceDays`
 * dienām. Pasākumu ir maz (desmitiem), tāpēc atlasām un kārtojam paši.
 */
export async function listPublicEvents(sinceDays = 400): Promise<EventCardData[]> {
  const since = new Date(Date.now() - sinceDays * 86400000).toISOString().slice(0, 10)
  const { data, error } = await createPublicClient()
    .from('events')
    .select(`${CARD_COLUMNS}, ${ORGANIZER}`)
    .gte('ends_on', since)
    .order('starts_on', { ascending: true })
    .limit(500)

  if (error) {
    console.error('Neizdevās ielādēt pasākumus:', error.message)
    return []
  }
  return (data ?? []).map((row) => toCard(row as unknown as Row))
}

/** Viena organizatora pasākumi profila lapai. */
export async function listCoachEvents(coachId: string): Promise<EventCardData[]> {
  const { data, error } = await createPublicClient()
    .from('events')
    .select(`${CARD_COLUMNS}, ${ORGANIZER}`)
    .eq('coach_id', coachId)
    .order('starts_on', { ascending: true })
    .limit(60)

  if (error) {
    console.error('Neizdevās ielādēt organizatora pasākumus:', error.message)
    return []
  }
  return (data ?? []).map((row) => toCard(row as unknown as Row))
}

export async function loadEvent(slug: string): Promise<EventDetail | null> {
  const { data, error } = await createPublicClient()
    .from('events')
    .select(`${CARD_COLUMNS}, description, ${ORGANIZER_DETAIL}`)
    .eq('slug', slug)
    .maybeSingle()

  if (error) {
    console.error('Neizdevās ielādēt pasākumu:', error.message)
    return null
  }
  if (!data) return null

  const row = data as unknown as Row & { description: string; published_at: string | null }
  const card = toCard(row)
  return {
    ...card,
    description: row.description ?? '',
    published_at: row.published_at ?? null,
    organizer: first<NonNullable<EventDetail['organizer']>>(row.coach_profiles),
  }
}
