import { useTranslations } from 'next-intl'
import { ChristmasScene } from './christmas-scene'

/**
 * Pēdējā diena, kad svētku sveiciens redzams: Zvaigznes diena, kad
 * eglīti Latvijā nopušķo. Pēc tam bloks pazūd pats.
 */
export const CHRISTMAS_UNTIL = '2027-01-06'

/**
 * Ziemassvētku sveiciens sākumlapas augšā. Eglītē deg tieši tik
 * gaismiņu, cik vietnē ir cilvēku: tas pats skaitlis, kas zemāk.
 */
export function ChristmasGreeting({ coachCount }: { coachCount: number }) {
  const t = useTranslations('Christmas')

  return (
    <ChristmasScene lights={coachCount} until={CHRISTMAS_UNTIL}>
      {/* Nav h1/h2: lapas virsraksts paliek zemāk */}
      <p className="font-display text-[2.6rem] leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
        {t('title')}
      </p>
      <p className="mx-auto mt-5 max-w-md leading-relaxed text-mist text-pretty sm:text-lg lg:mx-0">
        {t('wish')}
      </p>
      {coachCount > 0 && (
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-gold-soft text-pretty lg:mx-0">
          {t('lights', { count: coachCount })}
        </p>
      )}
    </ChristmasScene>
  )
}
