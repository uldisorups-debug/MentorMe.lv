import type { TopicKind } from '@/lib/topic-index'

/**
 * Speciālistu raksti un MentorMe padomi.
 *
 * 2026-12-07 blogā bija 78 raksti, no tiem 73 platformas padomi un 5
 * speciālistu raksti (Anna Lieckalniņa, Edgars Kruzmanis u.c.). Pēc
 * datuma tie pazuda starp padomiem, lai gan tieši tie parāda, ka šeit
 * raksta īsti cilvēki ar savu pieredzi. Tāpēc tie stāv pirmie.
 *
 * Platformas raksti ir tie, kuru autora profils ir fona profils
 * (is_background). Raksts bez autora skaitās pie padomiem.
 *
 * Tīrā daļa bez Next, lai to var pārbaudīt testos.
 */

type GroupablePost = {
  author: { is_background: boolean; niches: string[] } | null
}

/** Secība grupas iekšienē nemainās: kā atnāca, tā paliek (jaunākie augšā). */
export function splitCommunityPosts<T extends GroupablePost>(
  posts: T[]
): { community: T[]; house: T[] } {
  const community: T[] = []
  const house: T[] = []
  for (const post of posts) {
    if (post.author && !post.author.is_background) community.push(post)
    else house.push(post)
  }
  return { community, house }
}

/**
 * Speciālistu raksti tēmas lapai: autors strādā šajā tēmā vai nozarē.
 * Vietu lapām nav: autors no Rīgas neraksta par Rīgu.
 */
export function communityPostsForTopic<T extends GroupablePost>(
  posts: T[],
  kind: TopicKind,
  slug: string,
  nicheToSphere: Record<string, string>,
  limit = 3
): T[] {
  if (kind === 'vieta') return []
  return splitCommunityPosts(posts)
    .community.filter((post) => {
      const niches = post.author?.niches ?? []
      return kind === 'tema'
        ? niches.includes(slug)
        : niches.some((niche) => nicheToSphere[niche] === slug)
    })
    .slice(0, limit)
}

/**
 * Kurus MentorMe padomus rādīt tēmas lapā: līdz pieciem.
 *
 * Saraksta sākumā ir galvenie raksti, kas tēmai izvēlēti pirmie
 * ("Cik maksā koučs", "Kas ir koučs"), beigās jaunākie. Ja rakstu ir
 * vairāk, paliek abi gali: divi galvenie un trīs jaunākie. Tikai
 * jaunākie nozīmētu, ka tēmu lapas zaudē saites uz svarīgākajiem
 * rakstiem; tikai pirmie, ka jaunie raksti paliek bez saitēm.
 */
export function pickGuidePosts<T>(posts: T[], max = 5, head = 2): T[] {
  if (posts.length <= max) return posts
  return [...posts.slice(0, head), ...posts.slice(-(max - head))]
}

/** Platformas paraksts rakstiem, kurus raksta MentorMe pats. */
export const BRAND_NAME = 'MentorMe.lv'
export const BRAND_AVATAR = '/brand/mentorme-logo-kvadrats.jpg'

export type PostByline = {
  name: string
  avatarUrl: string | null
  /** Autora profila adrese; MentorMe rakstiem profila nav */
  profilePath: string | null
  isBrand: boolean
}

/**
 * Kā raksta autoru rādīt lapā.
 *
 * Platformas padomi (autora profils ir fona profils) parakstās ar
 * MentorMe.lv, nevis ar cilvēka vārdu: tie ir platformas raksti, un
 * speciālistu raksti tā atšķiras no tiem jau pēc paraksta.
 */
export function postByline(
  author: { full_name: string; slug: string; avatar_url: string | null; is_background: boolean } | null
): PostByline | null {
  if (!author) return null
  if (author.is_background) {
    return { name: BRAND_NAME, avatarUrl: BRAND_AVATAR, profilePath: null, isBrand: true }
  }
  return {
    name: author.full_name,
    avatarUrl: author.avatar_url,
    profilePath: `/${author.slug}`,
    isBrand: false,
  }
}
