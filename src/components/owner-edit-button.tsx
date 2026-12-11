'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Pencil } from 'lucide-react'
import { LinkButton } from '@/components/link-button'
import { createClient } from '@/lib/supabase/client'

/**
 * Poga "Rediģēt profilu" (vai pasākumu), ko redz tikai profila īpašnieks.
 *
 * Profils pats paliek parasts, tāds, kādu to redz citi. Nauris (6. dec.)
 * publicēja profilu, atvēra to, pamanīja kļūdu cenā un nevarēja atrast
 * ceļu atpakaļ uz redaktoru: publiskajā lapā nebija nevienas pogas.
 *
 * Pārbaude notiek pārlūkā no saglabātās sesijas, bez tīkla pieprasījuma,
 * lai lapa paliktu statiska. Tas ir tikai rādīšanas lēmums: redaktors
 * pats pārbauda, kam profils pieder.
 */
export function OwnerEditButton({
  coachUserId,
  href = '/dashboard/profile',
  label = 'editProfile',
}: {
  coachUserId: string | null
  href?: string
  label?: 'editProfile' | 'editEvent'
}) {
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
    <LinkButton href={href} variant="outline" size="sm" className="h-9 gap-2">
      <Pencil className="size-3.5" />
      {t(label)}
    </LinkButton>
  )
}
