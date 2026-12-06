'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Menu, User } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

/**
 * Navigācija telefonā.
 *
 * Līdz šim galvenes saites bija paslēptas zem lg izmēra, un telefonā
 * no visas lapas bija sasniedzams tikai logotips. Uz datora tas nebija
 * pamanāms; uz telefona lapa bija bez izejām.
 *
 * Tikai Nav grupas teksti: Footer grupa klientam netiek sūtīta, un
 * vilkt to iekšā viena vārda dēļ nozīmētu piekraut katru lapu.
 */
export function MobileNav() {
  const t = useTranslations('Nav')
  const [open, setOpen] = useState(false)
  const [signedIn, setSignedIn] = useState(false)

  /*
   * Ienākušam cilvēkam izvēlnē pirmā rinda ir viņa profils. Bez tās
   * telefonā uz redaktoru varēja tikt tikai caur vārdu galvenē, un to
   * neviens neatrada (Nauris, 6. dec.). Sesija tiek nolasīta lokāli.
   */
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session))
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const links = [
    { href: '/ka-tas-darbojas', label: t('howItWorks') },
    { href: '/blog', label: t('blog') },
    { href: '/#kouciem', label: t('forCoaches') },
  ]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            aria-label={t('menu')}
            className="size-9 px-0 text-mist hover:text-cream lg:hidden"
          >
            <Menu className="size-5" />
          </Button>
        }
      />

      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle className="font-display text-lg">
            Mentor<span className="text-gold">Me</span>
            <span className="text-mist">.lv</span>
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col gap-1 px-4 pb-6">
          {signedIn && (
            <Link
              href="/dashboard/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-base text-cream transition-colors hover:bg-surface"
            >
              <User className="size-4 text-gold" />
              {t('myProfile')}
            </Link>
          )}
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 text-base text-mist transition-colors hover:bg-surface hover:text-cream"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
