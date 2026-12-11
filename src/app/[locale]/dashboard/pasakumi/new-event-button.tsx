'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { todayInRiga } from '@/lib/event-utils'

/**
 * Jaunu pasākumu izveido uzreiz kā melnrakstu un aizved uz redaktoru,
 * tāpat kā rakstus. Vietu, valodas un tēmas ņemam no profila: lielākajai
 * daļai tās ir tādas pašas, un tukšu formu aizpildīt ir garlaicīgāk.
 */
export function NewEventButton({
  coachId,
  niches,
  languages,
  regionSlug,
  city,
}: {
  coachId: string
  niches: string[]
  languages: string[]
  regionSlug: string | null
  city: string | null
}) {
  const t = useTranslations('EventEditor')
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  async function create() {
    setBusy(true)
    setFailed(null)
    const start = new Date(`${todayInRiga()}T00:00:00Z`)
    start.setUTCDate(start.getUTCDate() + 21)
    const day = start.toISOString().slice(0, 10)

    const { data, error } = await createClient()
      .from('events')
      .insert({
        coach_id: coachId,
        title: t('draftTitle'),
        starts_on: day,
        ends_on: day,
        niches: niches.slice(0, 3),
        languages: languages.length > 0 ? languages : ['lv'],
        region_slug: regionSlug,
        city,
      })
      .select('id')
      .single()

    if (error || !data) {
      console.error('Pasākuma izveide neizdevās:', error?.message)
      setFailed(error?.code === 'P0004' ? t('limitReached') : t('saveError'))
      setBusy(false)
      return
    }
    router.push(`/dashboard/pasakumi/${data.id}`)
  }

  return (
    <div className="flex flex-col gap-2">
      <Button className="h-11 w-fit gap-2" disabled={busy} onClick={create}>
        <Plus className="size-4" />
        {busy ? t('creating') : t('new')}
      </Button>
      {failed && <p className="text-sm text-coral">{failed}</p>}
    </div>
  )
}
