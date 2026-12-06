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
