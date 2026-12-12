/**
 * Apvienotie raksti: vecā adrese -> raksts, kurā tā saturs tagad ir.
 *
 * Šie raksti konkurēja Google savā starpā (viens jautājums, trīs
 * atbildes). Apvienotie melnraksti ir drafts/seo-2026-12/.
 *
 * GAIDA LĒMUMU: kamēr MERGED_POSTS_ACTIVE ir false, nekas nemainās.
 * Ieslēdz to tikai reizē ar datubāzes izmaiņām (galvenajos rakstos
 * apvienotais teksts, vecie raksti noņemti no publikācijas), citādi
 * pāradresācija aizvedīs uz rakstu, kurā vēl nav apvienotā satura.
 *
 * Bez importiem: to lasa arī next.config.ts.
 */
export const MERGED_POSTS_ACTIVE = false

export const MERGED_POSTS: Record<string, string> = {
  // a) mentora atrašana
  'mentoru-programmas-latvija-bezmaksas-mentorings': 'ka-atrast-mentoru',
  'kur-atrast-mentoru-koucu-privatskolotaju-latvija': 'ka-atrast-mentoru',
  // b) koučings
  'koucings-latvija-veidi': 'koucs-kas-tas-ir-un-ka-izveleties-koucu',
  'biznesa-mentors-vai-biznesa-koucs': 'koucs-kas-tas-ir-un-ka-izveleties-koucu',
  // c) stress un izdegšana (Annas Lieckalniņas raksts netiek apvienots)
  'stress-darba-ka-mazinat': 'izdegsana-darba-kouc-vai-psihologs',
}

/** 301 no vecās adreses visās valodās, tikai kad apvienošana ieslēgta. */
export function mergedPostRedirects(): { source: string; destination: string; statusCode: 301 }[] {
  if (!MERGED_POSTS_ACTIVE) return []
  return Object.entries(MERGED_POSTS).flatMap(([from, to]) => [
    { source: `/blog/${from}`, destination: `/blog/${to}`, statusCode: 301 as const },
    { source: `/:locale(en|ru)/blog/${from}`, destination: `/:locale/blog/${to}`, statusCode: 301 as const },
  ])
}

/**
 * Rakstu saišu saraksts tēmu un lomu lapās: apvienotā raksta saite ved
 * uz galveno rakstu, un, ja galvenais jau ir sarakstā, dublikātu izmet.
 */
export function resolveMergedPosts<T extends readonly [string, string]>(posts: readonly T[]): T[] {
  if (!MERGED_POSTS_ACTIVE) return [...posts]
  const seen = new Set<string>()
  const out: T[] = []
  for (const post of posts) {
    const slug = MERGED_POSTS[post[0]] ?? post[0]
    if (seen.has(slug)) continue
    seen.add(slug)
    out.push((slug === post[0] ? post : [slug, post[1]]) as unknown as T)
  }
  return out
}
