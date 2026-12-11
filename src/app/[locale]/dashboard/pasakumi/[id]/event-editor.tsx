'use client'

import { useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowLeft, Eye, ImagePlus, Save, Send, Trash2, Undo2 } from 'lucide-react'
import { useRouter } from '@/i18n/navigation'
import { Field, Section } from '@/components/dashboard/field'
import { ChipPicker } from '@/components/dashboard/chip-picker'
import { useUnsavedGuard } from '@/components/dashboard/unsaved-guard'
import { useUploadError } from '@/components/dashboard/use-upload-error'
import { LinkButton } from '@/components/link-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { removeStoredFile, uploadFile } from '@/lib/upload-client'
import { UPLOAD_RULES } from '@/lib/uploads'
import { EVENT_MAX_DIMENSION, shrinkImage } from '@/lib/image-resize'
import { EVENT_KINDS, countryName, shortTime, todayInRiga } from '@/lib/event-utils'
import {
  DESCRIPTION_MAX,
  MAX_NICHES,
  SUMMARY_MAX,
  eventDraftToRow,
  hasEventErrors,
  validateEvent,
  type EventDraft,
  type EventErrors,
} from '@/lib/event-validation'
import { cn } from '@/lib/utils'
import type { EventRow } from '@/types/database'

/**
 * Valstis, kur Latvijas speciālisti visbiežāk rīko retrītus un darbnīcas.
 * Pilns ISO saraksts būtu 250 rindas, kurās neviens neko neatrod.
 */
const COUNTRIES = [
  'LV', 'LT', 'EE', 'FI', 'SE', 'NO', 'DK', 'DE', 'PL', 'AT', 'CH', 'CZ', 'NL',
  'GB', 'IE', 'FR', 'ES', 'PT', 'IT', 'GR', 'HR', 'CY', 'MT', 'GE', 'TR', 'AE',
  'EG', 'MA', 'KE', 'TZ', 'ZA', 'IN', 'LK', 'NP', 'TH', 'ID', 'VN', 'BA', 'MX', 'CR', 'PE', 'US',
]

const LANGUAGES = ['lv', 'en', 'ru', 'de', 'lt', 'et']

const KIND_KEYS = {
  masterclass: 'kindMasterclass',
  course: 'kindCourse',
  retreat: 'kindRetreat',
  experience: 'kindExperience',
} as const

function toDraft(event: EventRow): EventDraft {
  const text = (value: string | null) => value ?? ''
  const number = (value: number | null) => (value === null ? '' : String(value))
  return {
    kind: event.kind,
    title: event.title,
    summary: event.summary,
    description: event.description,
    starts_on: event.starts_on,
    ends_on: event.ends_on,
    start_time: shortTime(event.start_time) ?? '',
    register_by: text(event.register_by),
    attendance: event.attendance,
    country: event.country,
    city: text(event.city),
    venue: text(event.venue),
    region_slug: text(event.region_slug),
    price_from: number(event.price_from),
    price_to: number(event.price_to),
    capacity: number(event.capacity),
    languages: event.languages ?? [],
    niches: event.niches ?? [],
    image_url: event.image_url,
    is_cancelled: event.is_cancelled,
    is_sold_out: event.is_sold_out,
  }
}

export function EventEditor({
  event,
  userId,
  profilePublished,
  topics,
  regions,
}: {
  event: EventRow
  userId: string
  profilePublished: boolean
  topics: { value: string; label: string }[]
  regions: { value: string; label: string }[]
}) {
  const t = useTranslations('EventEditor')
  const locale = useLocale()
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const upload = useUploadError()

  const [draft, setDraft] = useState<EventDraft>(() => toDraft(event))
  const [published, setPublished] = useState(event.status === 'published')
  const [errors, setErrors] = useState<EventErrors>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [dirty, setDirty] = useState(false)
  /** Bilde, kas saglabāta datubāzē. Veco failu dzēšam tikai pēc saglabāšanas. */
  const [storedImage, setStoredImage] = useState(event.image_url)

  useUnsavedGuard(dirty, t('unsavedWarning'))

  const set = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((current) => {
      const next = { ...current, [key]: value }
      // Viendienas pasākumam beigas seko sākumam
      if (key === 'starts_on' && (current.ends_on === current.starts_on || current.ends_on < String(value))) {
        next.ends_on = String(value)
      }
      return next
    })
    setSavedAt(null)
    setDirty(true)
  }

  const countryOptions = useMemo(
    () =>
      COUNTRIES.map((code) => ({ value: code, label: countryName(code, locale) })).sort((a, b) =>
        a.value === 'LV' ? -1 : b.value === 'LV' ? 1 : a.label.localeCompare(b.label, locale)
      ),
    [locale]
  )
  const regionOptions = useMemo(
    () => [{ value: 'none', label: t('regionNone') }, ...regions],
    [regions, t]
  )
  const kindOptions = EVENT_KINDS.map((kind) => ({ value: kind, label: t(KIND_KEYS[kind]) }))
  const languageOptions = LANGUAGES.map((code) => ({
    value: code,
    label: new Intl.DisplayNames([locale], { type: 'language' }).of(code) ?? code,
  }))

  const message = (key: string | undefined) => (key ? t(key) : undefined)

  async function pickImage(file: File | undefined) {
    if (!file) return
    setUploading(true)
    upload.setError(null)
    const shrunk = await shrinkImage(file, EVENT_MAX_DIMENSION)
    if (!shrunk.ok) {
      upload.setError(upload.describe({ code: shrunk.error }))
      setUploading(false)
      return
    }
    const result = await uploadFile('event', shrunk.file, userId)
    setUploading(false)
    if (!result.ok) {
      upload.setError(upload.describe(result.error))
      return
    }
    // Iepriekšējo nesaglabāto augšupielādi var dzēst uzreiz: uz to nekas nenorāda
    if (draft.image_url && draft.image_url !== storedImage) {
      await removeStoredFile('event', draft.image_url)
    }
    set('image_url', result.url)
  }

  async function save(nextPublished = published) {
    const found = validateEvent(draft, { publishing: nextPublished, today: todayInRiga() })
    setErrors(found)
    if (hasEventErrors(found)) {
      setSaveError(t('fixErrors'))
      requestAnimationFrame(() =>
        document.querySelector('[data-field-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      )
      return
    }

    setSaving(true)
    setSaveError(null)
    const { data, error } = await createClient()
      .from('events')
      .update({ ...eventDraftToRow(draft), status: nextPublished ? 'published' : 'draft' })
      .eq('id', event.id)
      .select('slug, is_approved')
      .single()
    setSaving(false)

    if (error || !data) {
      console.error('Pasākuma saglabāšana neizdevās:', error?.message)
      setSaveError(error?.code === 'P0003' ? t('hiddenByAdmin') : t('saveError'))
      return
    }

    // Vecā bilde vairs nekur netiek rādīta
    if (storedImage && storedImage !== draft.image_url) {
      await removeStoredFile('event', storedImage)
    }
    setStoredImage(draft.image_url)
    setPublished(nextPublished)
    setSavedAt(Date.now())
    setDirty(false)

    // Saraksts, sākumlapa un tēmu lapas ir statiskas: bez šī pasākums tur neparādītos
    try {
      await fetch('/api/revalidate-profile', {
        method: 'POST',
        body: JSON.stringify({ eventId: event.id }),
      })
    } catch (refreshError) {
      console.error('Publisko lapu atsvaidzināšana:', refreshError)
    }
    router.refresh()
  }

  async function remove() {
    if (!window.confirm(t('deleteConfirm'))) return
    setDirty(false)
    setSaving(true)
    const { error } = await createClient().from('events').delete().eq('id', event.id)
    if (error) {
      console.error('Pasākuma dzēšana neizdevās:', error.message)
      setSaveError(t('saveError'))
      setSaving(false)
      return
    }
    for (const url of new Set([storedImage, draft.image_url])) {
      if (url) await removeStoredFile('event', url)
    }
    try {
      await fetch('/api/revalidate-profile', { method: 'POST', body: JSON.stringify({ eventsChanged: true }) })
    } catch {
      // Lapas atjaunosies pašas
    }
    router.push('/dashboard/pasakumi')
    router.refresh()
  }

  const pending = published && !event.is_approved && !event.hidden_by_admin
  const live = published && event.is_approved && !event.hidden_by_admin && profilePublished

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LinkButton
          href="/dashboard/pasakumi"
          variant="ghost"
          size="sm"
          className="-ml-2 gap-1.5 text-mist hover:text-cream"
        >
          <ArrowLeft className="size-3.5" />
          {t('backToList')}
        </LinkButton>
        <Badge variant={live ? 'default' : 'outline'}>
          {event.hidden_by_admin
            ? t('statusHidden')
            : pending
              ? t('statusPending')
              : published
                ? t('statusPublished')
                : t('statusDraft')}
        </Badge>
      </div>

      {pending && (
        <p className="rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-relaxed">
          {t('pendingNote')}
        </p>
      )}
      {published && !profilePublished && (
        <p className="rounded-xl border border-hairline bg-surface px-4 py-3 text-sm text-mist">
          {t('profileHiddenNote')}
        </p>
      )}

      <Section title={t('sectionWhat')}>
        <Field label={t('kind')} hint={t('kindHint')}>
          <div role="radiogroup" aria-label={t('kind')} className="flex flex-wrap gap-2">
            {kindOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={draft.kind === option.value}
                onClick={() => set('kind', option.value)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                  draft.kind === option.value
                    ? 'border-gold/50 bg-gold/15 text-cream'
                    : 'border-hairline bg-ink text-mist hover:text-cream'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label={t('title')} htmlFor="event-title" hint={t('titleHint')} error={message(errors.title)}>
          <Input
            id="event-title"
            value={draft.title}
            maxLength={120}
            onChange={(e) => set('title', e.target.value)}
            className="bg-ink"
          />
        </Field>

        <Field
          label={t('summary')}
          htmlFor="event-summary"
          hint={t('summaryHint')}
          error={message(errors.summary)}
        >
          <Textarea
            id="event-summary"
            value={draft.summary}
            maxLength={SUMMARY_MAX}
            rows={3}
            onChange={(e) => set('summary', e.target.value)}
            className="bg-ink"
          />
          <span className="self-end text-xs text-mist">
            {draft.summary.length}/{SUMMARY_MAX}
          </span>
        </Field>

        <Field
          label={t('description')}
          htmlFor="event-description"
          hint={t('descriptionHint')}
          error={message(errors.description)}
        >
          <Textarea
            id="event-description"
            value={draft.description}
            maxLength={DESCRIPTION_MAX}
            rows={12}
            onChange={(e) => set('description', e.target.value)}
            className="bg-ink leading-relaxed"
          />
          <span className="self-end text-xs text-mist">
            {draft.description.length}/{DESCRIPTION_MAX}
          </span>
        </Field>
      </Section>

      <Section title={t('sectionImage')}>
        <p className="-mt-2 text-sm text-mist">{t('imageHint')}</p>
        <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-hairline bg-ink">
          {draft.image_url ? (
            <Image src={draft.image_url} alt="" fill sizes="(min-width: 768px) 640px, 100vw" className="object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-sm text-mist">{t('noImage')}</div>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept={UPLOAD_RULES.event.mimeTypes.join(',')}
          className="sr-only"
          onChange={(e) => {
            pickImage(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>
            <ImagePlus className="size-4" />
            {uploading ? t('uploading') : draft.image_url ? t('replaceImage') : t('addImage')}
          </Button>
          {draft.image_url && (
            <Button type="button" variant="ghost" disabled={uploading} onClick={() => set('image_url', null)}>
              <Trash2 className="size-4" />
              {t('removeImage')}
            </Button>
          )}
        </div>
        {upload.error && <p className="text-sm text-coral">{upload.error}</p>}
      </Section>

      <Section title={t('sectionWhen')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('startsOn')} htmlFor="event-start" error={message(errors.starts_on)}>
            <Input
              id="event-start"
              type="date"
              value={draft.starts_on}
              onChange={(e) => set('starts_on', e.target.value)}
              className="bg-ink"
            />
          </Field>
          <Field label={t('endsOn')} htmlFor="event-end" error={message(errors.ends_on)}>
            <Input
              id="event-end"
              type="date"
              value={draft.ends_on}
              min={draft.starts_on}
              onChange={(e) => set('ends_on', e.target.value)}
              className="bg-ink"
            />
          </Field>
          <Field label={t('startTime')} htmlFor="event-time" hint={t('optional')} error={message(errors.start_time)}>
            <Input
              id="event-time"
              type="time"
              value={draft.start_time}
              onChange={(e) => set('start_time', e.target.value)}
              className="bg-ink"
            />
          </Field>
          <Field
            label={t('registerBy')}
            htmlFor="event-register"
            hint={t('registerByHint')}
            error={message(errors.register_by)}
          >
            <Input
              id="event-register"
              type="date"
              value={draft.register_by}
              max={draft.ends_on}
              onChange={(e) => set('register_by', e.target.value)}
              className="bg-ink"
            />
          </Field>
        </div>
      </Section>

      <Section title={t('sectionWhere')}>
        <div role="radiogroup" aria-label={t('attendance')} className="flex flex-wrap gap-2">
          {(['in_person', 'online'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={draft.attendance === mode}
              onClick={() => set('attendance', mode)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                draft.attendance === mode
                  ? 'border-gold/50 bg-gold/15 text-cream'
                  : 'border-hairline bg-ink text-mist hover:text-cream'
              )}
            >
              {mode === 'online' ? t('online') : t('inPerson')}
            </button>
          ))}
        </div>

        {draft.attendance === 'in_person' && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('country')} error={message(errors.country)}>
                <Select
                  items={countryOptions}
                  value={draft.country}
                  onValueChange={(next) => set('country', String(next))}
                >
                  <SelectTrigger className="h-10 w-full bg-ink">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {countryOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t('city')} htmlFor="event-city" error={message(errors.city)}>
                <Input
                  id="event-city"
                  value={draft.city}
                  maxLength={80}
                  placeholder={draft.country === 'LV' ? 'Rīga' : 'Ubud'}
                  onChange={(e) => set('city', e.target.value)}
                  className="bg-ink"
                />
              </Field>
            </div>
            <Field label={t('venue')} htmlFor="event-venue" hint={t('venueHint')}>
              <Input
                id="event-venue"
                value={draft.venue}
                maxLength={160}
                onChange={(e) => set('venue', e.target.value)}
                className="bg-ink"
              />
            </Field>
            {draft.country === 'LV' && (
              <Field label={t('region')} hint={t('regionHint')}>
                <Select
                  items={regionOptions}
                  value={draft.region_slug || 'none'}
                  onValueChange={(next) => set('region_slug', String(next) === 'none' ? '' : String(next))}
                >
                  <SelectTrigger className="h-10 w-full bg-ink">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {regionOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          </>
        )}
      </Section>

      <Section title={t('sectionDetails')}>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label={t('priceFrom')} htmlFor="event-price-from" error={message(errors.price_from)}>
            <Input
              id="event-price-from"
              inputMode="numeric"
              value={draft.price_from}
              placeholder="0"
              onChange={(e) => set('price_from', e.target.value.replace(/\D/g, ''))}
              className="bg-ink"
            />
          </Field>
          <Field label={t('priceTo')} htmlFor="event-price-to" error={message(errors.price_to)}>
            <Input
              id="event-price-to"
              inputMode="numeric"
              value={draft.price_to}
              onChange={(e) => set('price_to', e.target.value.replace(/\D/g, ''))}
              className="bg-ink"
            />
          </Field>
          <Field label={t('capacity')} htmlFor="event-capacity" error={message(errors.capacity)}>
            <Input
              id="event-capacity"
              inputMode="numeric"
              value={draft.capacity}
              onChange={(e) => set('capacity', e.target.value.replace(/\D/g, ''))}
              className="bg-ink"
            />
          </Field>
        </div>
        <p className="-mt-2 text-xs text-mist">{t('priceHint')}</p>

        <Field label={t('languages')} error={message(errors.languages)}>
          <ChipPicker
            label={t('languages')}
            options={languageOptions}
            selected={draft.languages}
            onChange={(next) => set('languages', next)}
          />
        </Field>

        <Field label={t('topics')} hint={t('topicsHint', { max: MAX_NICHES })} error={message(errors.niches)}>
          {topics.length > 0 ? (
            <ChipPicker
              label={t('topics')}
              options={topics}
              selected={draft.niches}
              max={MAX_NICHES}
              onChange={(next) => set('niches', next)}
            />
          ) : (
            <p className="text-sm text-mist">{t('topicsEmpty')}</p>
          )}
        </Field>

        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--color-gold)]"
              checked={draft.is_sold_out}
              onChange={(e) => set('is_sold_out', e.target.checked)}
            />
            {t('soldOut')}
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--color-gold)]"
              checked={draft.is_cancelled}
              onChange={(e) => set('is_cancelled', e.target.checked)}
            />
            {t('cancelledCheck')}
          </label>
        </div>
      </Section>

      <div className="sticky bottom-0 z-10 -mx-6 flex flex-wrap items-center gap-3 border-t border-hairline bg-ink/95 px-6 py-4 backdrop-blur">
        {published ? (
          <>
            <Button className="h-11 gap-2" disabled={saving || uploading} onClick={() => save(true)}>
              <Save className="size-4" />
              {saving ? t('saving') : t('save')}
            </Button>
            <Button variant="outline" className="h-11 gap-2" disabled={saving} onClick={() => save(false)}>
              <Undo2 className="size-4" />
              {t('unpublish')}
            </Button>
          </>
        ) : (
          <>
            <Button className="h-11 gap-2" disabled={saving || uploading} onClick={() => save(true)}>
              <Send className="size-4" />
              {saving ? t('saving') : t('publish')}
            </Button>
            <Button variant="outline" className="h-11 gap-2" disabled={saving || uploading} onClick={() => save(false)}>
              <Save className="size-4" />
              {t('saveDraft')}
            </Button>
          </>
        )}
        {live && !dirty && (
          <LinkButton href={`/pasakumi/${event.slug}`} variant="ghost" className="h-11 gap-2 text-mist hover:text-cream">
            <Eye className="size-4" />
            {t('view')}
          </LinkButton>
        )}
        <Button variant="ghost" className="ml-auto h-11 gap-2 text-mist hover:text-coral" disabled={saving} onClick={remove}>
          <Trash2 className="size-4" />
          {t('delete')}
        </Button>
        {saveError && <p className="w-full text-sm text-coral">{saveError}</p>}
        {savedAt && !saveError && <p className="w-full text-sm text-mist">{t('saved')}</p>}
      </div>
    </div>
  )
}
