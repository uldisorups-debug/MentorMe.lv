import { jsonLdHtml } from '@/lib/json-ld'

/**
 * Jautājumi ar atbildēm un FAQPage strukturētie dati vienā vietā, lai
 * lapā redzamais un Google iesniegtais teksts vienmēr būtu viens un tas
 * pats (Google to prasa: FAQ shēmā tikai tas, kas redzams lapā).
 */
export function FaqSection({
  title,
  items,
  lead,
  id = 'jautajumi',
  className,
}: {
  title: string
  items: [string, string][]
  /** Īss ievads zem virsraksta (nav daļa no FAQ shēmas) */
  lead?: string
  id?: string
  className?: string
}) {
  if (items.length === 0) return null
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }
  return (
    <section id={id} aria-labelledby={`${id}-virsraksts`} className={className}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <h2 id={`${id}-virsraksts`} className="font-display text-3xl">
        {title}
      </h2>
      {lead && <p className="mt-4 leading-relaxed text-mist">{lead}</p>}
      <dl className="mt-6 flex flex-col gap-5">
        {items.map(([q, a]) => (
          <div key={q}>
            <dt className="font-medium">{q}</dt>
            <dd className="mt-1.5 leading-relaxed text-mist">{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
