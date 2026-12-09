import { createPublicClient } from '@/lib/supabase/public'
import { autoExcerpt } from '@/lib/markdown'
import type { PostStatus } from '@/types/database'

export type PostAuthor = {
  full_name: string
  slug: string
  avatar_url: string | null
  /** Pārbaudīts profils: saites viņa rakstos ir pilnvērtīgas. */
  is_verified: boolean
  /** Platformas pašu profils: tā raksti ir MentorMe padomi, ne speciālista */
  is_background: boolean
  /** Autora tēmas: pēc tām raksts parādās tēmu lapās */
  niches: string[]
}

export type PostSummary = {
  id: string
  slug: string
  title: string
  excerpt: string
  published_at: string | null
  view_count: number
  author: PostAuthor | null
  /** Valoda, kurā ir šis teksts: 'lv' oriģinālam, 'en' vai 'ru' tulkojumam */
  lang: string
}

/** Valodas, kurās rakstus tulkojam. Latviešu ir oriģināls. */
export const TRANSLATED_LOCALES = ['en', 'ru'] as const

function isTranslatedLocale(locale: string): boolean {
  return (TRANSLATED_LOCALES as readonly string[]).includes(locale)
}

export type PostDetail = PostSummary & {
  content: string
  updated_at: string
  status: PostStatus
  /** Valodas, kurās raksts pieejams, ieskaitot 'lv' */
  languages: string[]
}

/** PostgREST ligzdoto autoru atgriež kā objektu vai masīvu atkarībā no saites. */
function firstAuthor(value: unknown): PostAuthor | null {
  if (!value) return null
  const row = Array.isArray(value) ? value[0] : value
  if (!row || typeof row !== 'object') return null
  const author = row as Partial<PostAuthor>
  if (!author.full_name || !author.slug) return null
  return {
    full_name: author.full_name,
    slug: author.slug,
    avatar_url: author.avatar_url ?? null,
    is_verified: author.is_verified === true,
    is_background: author.is_background === true,
    niches: Array.isArray(author.niches) ? author.niches : [],
  }
}

const AUTHOR_SELECT =
  'coach_profiles(full_name, slug, avatar_url, is_verified, is_background, niches)'

/**
 * Publicētie raksti sarakstam.
 *
 * Latviski visi. Angliski un krieviski: MentorMe raksti, kuriem ir
 * tulkojums (ar tulkoto virsrakstu un kopsavilkumu), un speciālistu
 * raksti oriģinālvalodā, jo tos bez autora piekrišanas netulkojam.
 * Netulkots MentorMe raksts citā valodā netiek rādīts vispār.
 */
export async function listPublishedPosts(locale = 'lv'): Promise<PostSummary[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('posts')
    /*
     * content šeit vairs nav. Agrāk to vilka tikai tāpēc, ka kopsavilkums
     * varēja izrādīties tukšs — tas nozīmēja lejupielādēt visus rakstus
     * pilnībā, lai parādītu divas rindiņas. Tagad kopsavilkumu aizpilda
     * redaktors saglabāšanas brīdī.
     */
    .select(
      `id, slug, title, excerpt, published_at, view_count, ${AUTHOR_SELECT}`
    )
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  if (error) {
    console.error('Neizdevās ielādēt rakstus:', error.message)
    return []
  }

  const posts: PostSummary[] = (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt?.trim() ?? '',
    published_at: row.published_at,
    view_count: row.view_count,
    author: firstAuthor(row.coach_profiles),
    lang: 'lv',
  }))

  if (!isTranslatedLocale(locale)) return posts

  const { data: translations, error: trError } = await supabase
    .from('post_translations')
    .select('post_id, title, excerpt')
    .eq('locale', locale as 'en' | 'ru')

  if (trError) {
    console.error('Neizdevās ielādēt rakstu tulkojumus:', trError.message)
  }
  const byPost = new Map((translations ?? []).map((t) => [t.post_id as string, t]))

  return posts.flatMap((post) => {
    const tr = byPost.get(post.id)
    if (tr) {
      return [{ ...post, title: tr.title as string, excerpt: (tr.excerpt as string).trim(), lang: locale }]
    }
    // Speciālista raksts paliek oriģinālvalodā, MentorMe raksts bez tulkojuma nerādās
    return post.author && !post.author.is_background ? [post] : []
  })
}

/**
 * Viens raksts. Citā valodā atgriež tulkojumu, ja tāds ir, citādi
 * oriģinālu ar lang 'lv' (lapa tad norāda canonical uz latviešu versiju).
 */
export async function loadPost(slug: string, locale = 'lv'): Promise<PostDetail | null> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('posts')
    .select(
      `id, slug, title, excerpt, content, published_at, updated_at, view_count, status, ${AUTHOR_SELECT}, post_translations(locale, title, excerpt, content, updated_at)`
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) console.error('Neizdevās ielādēt rakstu:', error.message)
  if (!data) return null

  type Translation = { locale: string; title: string; excerpt: string; content: string; updated_at: string }
  const translations = (Array.isArray(data.post_translations) ? data.post_translations : []) as Translation[]
  const tr = isTranslatedLocale(locale) ? translations.find((t) => t.locale === locale) : undefined

  const base = {
    id: data.id,
    slug: data.slug,
    published_at: data.published_at,
    view_count: data.view_count,
    status: data.status,
    author: firstAuthor(data.coach_profiles),
    languages: ['lv', ...translations.map((t) => t.locale)],
  }

  if (tr) {
    return {
      ...base,
      title: tr.title,
      excerpt: tr.excerpt?.trim() || autoExcerpt(tr.content),
      content: tr.content,
      updated_at: tr.updated_at,
      lang: locale,
    }
  }

  return {
    ...base,
    title: data.title,
    excerpt: data.excerpt?.trim() || autoExcerpt(data.content),
    content: data.content,
    updated_at: data.updated_at,
    lang: 'lv',
  }
}

/** Raksti sitemapam: adrese, labošanas datums un tulkojumu valodas. */
export async function listPostSlugs(): Promise<
  { slug: string; updatedAt: string; translations: { locale: string; updatedAt: string }[] }[]
> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('posts')
    .select('slug, updated_at, post_translations(locale, updated_at)')
    .eq('status', 'published')

  if (error) {
    console.error('Neizdevās ielādēt rakstu slug sarakstu:', error.message)
    return []
  }
  return (data ?? []).map((row) => ({
    slug: row.slug,
    updatedAt: row.updated_at,
    translations: (Array.isArray(row.post_translations) ? row.post_translations : []).map(
      (t: { locale: string; updated_at: string }) => ({ locale: t.locale, updatedAt: t.updated_at })
    ),
  }))
}
