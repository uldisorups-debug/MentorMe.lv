'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'

type Where = 'lv' | 'abroad' | 'online'

export type FilterItem = {
  id: string
  where: Where
  /** YYYY-MM: mēneši, kuros pasākums notiek (vairāku mēnešu kursam vairāki) */
  months: string[]
  node: React.ReactNode
}

/**
 * Filtrs pār jau uz servera uzzīmētām kartītēm. Visas kartītes ir HTML
 * kodā, tāpēc Google un AI rīki redz visus pasākumus neatkarīgi no tā,
 * ko cilvēks izvēlējies. Filtrs tikai paslēpj.
 */
export function EventFilter({
  items,
  locale,
  labels,
}: {
  items: FilterItem[]
  locale: string
  labels: {
    filterLabel: string
    all: string
    lv: string
    abroad: string
    online: string
    monthLabel: string
    allMonths: string
    noMatch: string
  }
}) {
  const [where, setWhere] = useState<Where | 'all'>('all')
  const [month, setMonth] = useState('all')

  const wheres = (['lv', 'abroad', 'online'] as const).filter((w) => items.some((i) => i.where === w))
  const months = useMemo(() => {
    const all = [...new Set(items.flatMap((i) => i.months))].sort()
    const format = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale === 'ru' ? 'ru-RU' : 'lv-LV', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
    return all.map((m) => ({ value: m, label: format.format(new Date(`${m}-01T00:00:00Z`)) }))
  }, [items, locale])

  const visible = items.filter(
    (i) => (where === 'all' || i.where === where) && (month === 'all' || i.months.includes(month))
  )

  const chip = (value: Where | 'all', label: string) => (
    <button
      key={value}
      type="button"
      aria-pressed={where === value}
      onClick={() => setWhere(value)}
      className={cn(
        'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
        where === value
          ? 'border-gold/50 bg-gold/15 text-cream'
          : 'border-hairline text-mist hover:text-cream'
      )}
    >
      {label}
    </button>
  )

  return (
    <div>
      {(wheres.length > 1 || months.length > 1) && (
        <div className="flex flex-wrap items-center gap-2">
          {wheres.length > 1 && (
            <div role="group" aria-label={labels.filterLabel} className="flex flex-wrap gap-2">
              {chip('all', labels.all)}
              {wheres.map((w) => chip(w, labels[w]))}
            </div>
          )}
          {months.length > 1 && (
            <label className="ml-auto flex items-center gap-2 text-sm text-mist">
              <span className="sr-only">{labels.monthLabel}</span>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="h-9 rounded-lg border border-hairline bg-ink px-3 text-sm text-cream"
              >
                <option value="all">{labels.allMonths}</option>
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="grid" hidden={!visible.includes(item)}>
            {item.node}
          </li>
        ))}
      </ul>
      {visible.length === 0 && (
        <p className="mt-6 rounded-2xl border border-dashed border-hairline px-6 py-10 text-center text-sm text-mist">
          {labels.noMatch}
        </p>
      )}
    </div>
  )
}
