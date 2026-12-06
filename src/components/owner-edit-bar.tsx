'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Pencil } from 'lucide-react'
import { LinkButton } from '@/components/link-button'
import { createClient } from '@/lib/supabase/client'

/**
 * Josla profila augšā, ko redz tikai profila īpašnieks.
 *
 * Nauris (6. dec.) publicēja profilu, atvēra to, pamanīja kļūdu cenā un
 * nevarēja atrast ceļu atpakaļ uz redaktoru. Publiskajā lapā nebija
 * nevienas pogas, telefona izvēlnē arī ne. Vienīgā ieeja bija viņa vārds
 * galvenē, un to, ka tā ir izvēlne, neviens neuzmin.
 *
 * Pārbaude notiek pārlūkā no saglabātās sesijas, bez tīkla pieprasījuma,
 * lai lapa paliktu statiska. Tas ir tikai rādīšanas lēmums: redaktors
 * pats pārbauda, kam profils pieder.
 */
export function OwnerEditBar({ coachUserId }: { coachUserId: string | null }) {
  const t = useTranslations('Nav')
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    if (!coachUserId) return
    let active = true
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (active) setIsOwner(data.session?.user.id === coachUserId)
      })
    return () => {
      active = false
    }
  }, [coachUserId])

  if (!isOwner) return null

  return (
    <div className="border-b border-gold/30 bg-gold/10 px-6 py-3">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-mist">
          <span className="font-medium text-cream">{t('ownerTitle')}</span>{' '}
          {t('ownerBody')}
        </p>
        <LinkButton href="/dashboard/profile" className="h-10 gap-2 px-4">
          <Pencil className="size-4" />
          {t('ownerEdit')}
        </LinkButton>
      </div>
    </div>
  )
}
