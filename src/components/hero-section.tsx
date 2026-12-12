import { useTranslations } from 'next-intl'
import { ArrowRight } from 'lucide-react'
import { LinkButton } from '@/components/link-button'
import { TypingHeadline } from '@/components/typing-headline'

export function HeroSection({
  coachCount,
  sphereCount,
  intro,
}: {
  coachCount: number
  sphereCount: number
  /** Divi teikumi: kas tas ir un cik maksā (content/home-faq.ts) */
  intro?: string
}) {
  const t = useTranslations('Hero')
  const rotating = t.raw('rotating') as string[]

  return (
    <section className="relative overflow-hidden px-6 pt-20 pb-16 sm:pt-28 sm:pb-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-4xl leading-[1.1] font-medium text-balance sm:text-6xl">
          {/*
            Virsrinda — tas, ko cilvēks Google ieraksta. Rotējošais vārds
            zemāk parādās tikai pārlūkā, tāpēc virsrakstā bez šīs rindas
            meklētājs redzēja vien "Sveiki. Tu meklē".
          */}
          <span className="mb-5 block font-sans text-xs font-semibold tracking-[0.22em] text-gold uppercase sm:text-sm">
            {t('eyebrow')}
          </span>
          <span aria-hidden="true">
            {t('greeting')}
            <br />
            {/* Rinda ar rotējošo vārdu — min-h tur augstumu, lai teksts zemāk nelēkā */}
            <span className="mt-2 inline-flex min-h-[1.2em] items-center justify-center">
              <TypingHeadline words={rotating} />
            </span>
          </span>
          <span className="sr-only">
            {t('greeting')} {rotating.join(' ')}
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-mist text-balance sm:text-xl">
          {t('subline')}
        </p>
        {intro && (
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-mist/90 sm:text-base">
            {intro}
          </p>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <LinkButton
            href="/#kouci"
            size="lg"
            className="h-12 w-full gap-2 px-6 text-base shadow-[0_0_40px_-12px_var(--gold)] sm:w-auto"
          >
            {t('ctaPrimary')}
            <ArrowRight className="size-4" />
          </LinkButton>
          <LinkButton
            href="/auth/login?next=%2Fdashboard%2Fprofile"
            size="lg"
            variant="outline"
            className="h-12 w-full px-6 text-base sm:w-auto"
          >
            {t('ctaSecondary')}
          </LinkButton>
        </div>

        <dl className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm">
          <div className="flex items-baseline gap-2">
            <dt className="sr-only">{t('statCoaches', { count: coachCount })}</dt>
            <dd className="font-display text-2xl text-gold">{coachCount}</dd>
            <span className="text-mist">
              {t('statCoaches', { count: coachCount })}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="sr-only">{t('statFields', { count: sphereCount })}</dt>
            <dd className="font-display text-2xl text-gold">{sphereCount}</dd>
            <span className="text-mist">
              {t('statFields', { count: sphereCount })}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="sr-only">{t('statPrice')}</dt>
            <dd className="font-display text-2xl text-gold">0 €</dd>
            <span className="text-mist">{t('statPrice')}</span>
          </div>
        </dl>
      </div>
    </section>
  )
}
