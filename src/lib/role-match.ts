import { normalize } from './search.ts'

/**
 * Kurš profils pieder lapai "Mentori Latvijā" un kurš "Kouči Latvijā".
 *
 * Tīrā daļa bez datubāzes, lai var pārbaudīt testos.
 *
 * Koučs: tēma "… koučings" vai pats sevi sauc par kouču (coach).
 * Mentors: pats sevi sauc par mentoru, vai strādā biznesa, vadības un
 * karjeras tēmās, kur cilvēki meklē tieši pieredzējušu padomdevēju.
 */
export type Role = 'mentori' | 'kouci'

const MENTOR_NICHES = new Set([
  'bizness',
  'uznemuma-sakums',
  'karjera',
  'finanses',
  'pardosana',
  'marketings',
  'kouc-bizness',
  'kouc-vadiba',
  'projektu-un-procesu-vadiba',
])

function words(text: string | null | undefined): string[] {
  return normalize(text ?? '').split(' ').filter(Boolean)
}

export function matchesRole(
  role: Role,
  coach: { niches: string[]; tagline: string | null; bio?: string | null; is_background: boolean }
): boolean {
  if (coach.is_background) return false
  const text = [...words(coach.tagline), ...words(coach.bio)]

  if (role === 'kouci') {
    return (
      coach.niches.some((n) => n.startsWith('kouc-')) ||
      text.some((w) => w.startsWith('kouc') || w.startsWith('coach'))
    )
  }

  return (
    coach.niches.some((n) => MENTOR_NICHES.has(n)) ||
    text.some((w) => w.startsWith('mentor'))
  )
}
