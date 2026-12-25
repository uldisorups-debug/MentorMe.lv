import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { SUPPORT_PAGE, SUPPORT_PAYMENT } from '@/content/support'
import { pageAlternates, routing } from '@/i18n/routing'

function content(locale: string) {
  return SUPPORT_PAGE[locale] ?? SUPPORT_PAGE[routing.defaultLocale]
}

/** Lapu atrod tikai caur kājeni: meklētājos un sitemap tās nav. */
export async function generateMetadata({
  params,
}: PageProps<'/[locale]/atbalstit'>): Promise<Metadata> {
  const { locale } = await params
  const c = content(locale)
  return {
    title: c.title,
    description: c.lead,
    alternates: pageAlternates(locale, '/atbalstit'),
    robots: { index: false, follow: true },
  }
}

/** `select-all`: viens klikšķis iezīmē visu vērtību, lai to var nokopēt. */
function Row({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex flex-col gap-1 border-t border-hairline py-3 sm:flex-row sm:gap-6">
      <dt className="text-sm text-mist sm:w-44 sm:shrink-0">{label}</dt>
      <dd className="text-sm break-words select-all">{children}</dd>
    </div>
  )
}

export default async function SupportPage({
  params,
}: PageProps<'/[locale]/atbalstit'>) {
  const { locale } = await params
  setRequestLocale(locale)
  const c = content(locale)

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-3xl sm:text-4xl">{c.title}</h1>
      <p className="mt-5 max-w-xl leading-relaxed text-mist">{c.lead}</p>

      <dl className="mt-10 border-b border-hairline">
        <Row label={c.recipient}>{SUPPORT_PAYMENT.recipient}</Row>
        <Row label={c.reg}>{SUPPORT_PAYMENT.reg}</Row>
        <Row label={c.bank}>{SUPPORT_PAYMENT.bank}</Row>
        <Row label="IBAN">{SUPPORT_PAYMENT.iban}</Row>
        <Row label="SWIFT / BIC">{SUPPORT_PAYMENT.bic}</Row>
        <Row label={c.purpose}>{SUPPORT_PAYMENT.purpose}</Row>
      </dl>

      <p className="mt-6 text-sm leading-relaxed text-mist">{c.note}</p>
    </div>
  )
}
