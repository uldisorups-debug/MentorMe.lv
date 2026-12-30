import { useTranslations } from 'next-intl'
import { WinterScene } from './winter-scene'

/** Pēdējā diena, kad sveiciens redzams. Pēc tam bloks pazūd pats. */
export const NEW_YEAR_UNTIL = '2027-01-10'

/**
 * Jaunā gada sveiciens sākumlapas augšā: ziemas nakts, kurā zvaigznes
 * saliekas skaitlī 2027. To ir tieši tik, cik vietnē cilvēku: tas pats
 * skaitlis, kas zemāk.
 */
export function NewYearGreeting({ coachCount }: { coachCount: number }) {
  const t = useTranslations('NewYear')

  return (
    <WinterScene stars={coachCount} until={NEW_YEAR_UNTIL}>
      {/* Nav h1/h2: lapas virsraksts paliek zemāk */}
      <p className="font-display text-[2.6rem] leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
        {t('title')}
      </p>
      <p className="mx-auto mt-5 max-w-md leading-relaxed text-mist text-pretty sm:text-lg lg:mx-0">
        {t('wish')}
      </p>
      {coachCount > 0 && (
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-gold-soft text-pretty lg:mx-0">
          {t('stars', { count: coachCount })}
        </p>
      )}
    </WinterScene>
  )
}
