'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'
import { removeAllUserFiles } from '@/lib/upload-client'
import { cn } from '@/lib/utils'
import { LEAVE_REASONS, type LeaveReason } from '@/lib/leave-reasons'

function newCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000))
}

/**
 * Profila un visu datu dzēšana (VDAR 17. pants, tiesības uz dzēšanu).
 *
 * Profila lapas apakšā maza saite. Divi soļi, lai nejauši neizdzēstu:
 * 1) "Žēl, ka mūs pamet": iemesli un brīvs teksts, nav obligāti;
 * 2) brīdinājums, ka atsaukt nevarēs, un četri cipari jāieraksta pašam
 *    (tos nevar iezīmēt un iekopēt).
 *
 * Vispirms faili caur Storage API, tad konts. SQL failus dzēst nedrīkst:
 * Supabase to aizliedz ar trigeri, un rinda bez faila atstātu bildi
 * publiski pieejamu pēc tiešās saites.
 */
export function DeleteAccount() {
  const t = useTranslations('Account')
  const router = useRouter()

  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<'why' | 'confirm'>('why')
  const [reasons, setReasons] = useState<LeaveReason[]>([])
  const [comment, setComment] = useState('')
  const [code, setCode] = useState('')
  const [typed, setTyped] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canDelete = typed.trim() === code && code !== ''

  function start() {
    setStep('why')
    setReasons([])
    setComment('')
    setTyped('')
    setError(null)
    setCode(newCode())
    setOpen(true)
  }

  function toggle(reason: LeaveReason) {
    setReasons((current) =>
      current.includes(reason) ? current.filter((r) => r !== reason) : [...current, reason]
    )
  }

  async function remove() {
    if (!canDelete || deleting) return
    setDeleting(true)
    setError(null)

    const supabase = createClient()

    // Faili pirmie: pēc konta dzēšanas sesijas vairs nav un
    // krātuvei mēs klāt netiekam
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) await removeAllUserFiles(user.id)

    const { error: rpcError } = await supabase.rpc('delete_own_account', {
      p_reasons: reasons,
      p_comment: comment.trim() || undefined,
    })

    if (rpcError) {
      console.error('Konta dzēšana neizdevās:', rpcError.message)
      setError(t('deleteError'))
      setDeleting(false)
      return
    }

    await supabase.auth.signOut()
    setOpen(false)
    router.push('/')
    router.refresh()
  }

  return (
    <>
      <button
        type="button"
        onClick={start}
        className="text-xs text-mist/70 underline-offset-4 transition-colors hover:text-coral hover:underline"
      >
        {t('deleteLink')}
      </button>

      <Dialog open={open} onOpenChange={(next) => !deleting && setOpen(next)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto border border-hairline bg-surface p-6 sm:max-w-md">
          {step === 'why' ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl font-normal">{t('sorryTitle')}</DialogTitle>
                <DialogDescription className="leading-relaxed text-mist">{t('sorryLead')}</DialogDescription>
              </DialogHeader>

              <fieldset className="flex flex-col gap-2">
                <legend className="sr-only">{t('reasonsLabel')}</legend>
                {LEAVE_REASONS.map((reason) => {
                  const checked = reasons.includes(reason)
                  return (
                    <label
                      key={reason}
                      className={cn(
                        'flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors',
                        checked ? 'border-gold/60 bg-gold/10' : 'border-hairline hover:border-gold/30'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(reason)}
                        className="mt-0.5 size-4 shrink-0 accent-[var(--gold)]"
                      />
                      {t(`reason_${reason}`)}
                    </label>
                  )
                })}
              </fieldset>

              <div>
                <label htmlFor="leave-comment" className="text-sm font-medium">
                  {t('commentLabel')}
                </label>
                <Textarea
                  id="leave-comment"
                  value={comment}
                  maxLength={2000}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder={t('commentPlaceholder')}
                  className="mt-2 min-h-24 bg-ink"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="ghost" className="h-10 text-mist" onClick={() => setOpen(false)}>
                  {t('stay')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 border-coral/40 text-coral hover:bg-coral/10"
                  onClick={() => setStep('confirm')}
                >
                  {t('continue')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 font-display text-2xl font-normal">
                  <TriangleAlert className="size-5 shrink-0 text-coral" aria-hidden="true" />
                  {t('warnTitle')}
                </DialogTitle>
                <DialogDescription className="leading-relaxed text-mist">{t('warnBody')}</DialogDescription>
              </DialogHeader>

              <div>
                <label htmlFor="delete-code" className="text-sm font-medium">
                  {t('codeLabel')}
                </label>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {/* Cipari kā bilde: iezīmēt un iekopēt nevar, jāieraksta pašam */}
                  <span
                    aria-label={code.split('').join(' ')}
                    className="pointer-events-none rounded-lg border border-coral/30 bg-ink px-4 py-2 font-display text-2xl tracking-[0.35em] text-cream select-none"
                  >
                    {code}
                  </span>
                  <Input
                    id="delete-code"
                    value={typed}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    onChange={(event) => setTyped(event.target.value.replace(/\D/g, ''))}
                    className="h-11 w-28 bg-ink text-center text-lg tracking-[0.3em]"
                  />
                </div>
              </div>

              {error && <p className="text-sm text-coral">{error}</p>}

              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 text-mist"
                  disabled={deleting}
                  onClick={() => setStep('why')}
                >
                  {t('back')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 border-coral/50 bg-coral/10 text-coral hover:bg-coral/20"
                  disabled={!canDelete || deleting}
                  onClick={remove}
                >
                  {deleting ? t('deleting') : t('deleteForever')}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
