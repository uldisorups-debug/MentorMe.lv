'use client'

import { useCallback, useMemo, useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { ExternalLink, Save } from 'lucide-react'
import { AvatarUpload } from '@/components/dashboard/avatar-upload'
import { cleanText } from '@/lib/linkify'
import { ChipPicker } from '@/components/dashboard/chip-picker'
import { useUnsavedGuard } from '@/components/dashboard/unsaved-guard'
import { ACCOUNT_CHANGED } from '@/components/use-account'
import {
  ContactsSection,
  type ContactDraft,
} from '@/components/dashboard/contacts-section'
import { CultureEditor } from '@/components/dashboard/culture-editor'
import { SeoSection, type SeoDraft } from '@/components/dashboard/seo-section'
import { TopicSuggest } from '@/components/dashboard/topic-suggest'
import { Field, Section } from '@/components/dashboard/field'
import { initials } from '@/components/coach-avatar'
import { LinkButton } from '@/components/link-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'
import {
  hasErrors,
  validateProfile,
  type FieldErrors,
  type ProfileDraft,
} from '@/lib/profile-validation'
import { hasAnyContact } from '@/lib/contacts'
import { normalizeSocial, SOCIAL_COLUMNS, SOCIAL_KINDS, type SocialKind } from '@/lib/social-links'
import type {
  BookEntry,
  CoachContacts,
  CoachProfile,
  ExperienceKind,
  MovieEntry,
  MusicEntry,
  PriceTier,
  QualificationLevel,
  TeachingFormat,
} from '@/types/database'

const LANGUAGE_OPTIONS = [
  { value: 'lv', label: 'Latviešu' },
  { value: 'en', label: 'Angļu' },
  { value: 'ru', label: 'Krievu' },
]

const MAX_NICHES = 4

export function ProfileEditor({
  userId,
  coach,
  contacts: savedContacts,
  categories,
  regions,
}: {
  userId: string
  coach: CoachProfile
  contacts: CoachContacts | null
  categories: { value: string; label: string }[]
  regions: { value: string; label: string }[]
}) {
  const t = useTranslations('Editor')
  const router = useRouter()

  // Teksta lauki dzīvo kā virknes — tā tukšs lauks paliek tukšs,
  // nevis pārvēršas par 0.
  const [draft, setDraft] = useState<ProfileDraft>({
    slug: coach.slug,
    full_name: coach.full_name,
    tagline: coach.tagline ?? '',
    bio: coach.bio ?? '',
    years_experience:
      coach.years_experience === null ? '' : String(coach.years_experience),
    price_from: coach.price_from === null ? '' : String(coach.price_from),
    price_to: coach.price_to === null ? '' : String(coach.price_to),
    calendly_url: coach.calendly_url ?? '',
    niches: coach.niches,
    session_languages: coach.session_languages,
    is_published: coach.is_published,
    has_contact: false, // aizpildās save() brīdī
    contacts_filled: false,
    consent_given: false,
  })

  const [qualification, setQualification] = useState<
    QualificationLevel | 'unknown'
  >(coach.qualification ?? 'unknown')
  const [certNote, setCertNote] = useState(coach.cert_note ?? '')
  const [priceTier, setPriceTier] = useState<PriceTier>(coach.price_tier)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(coach.avatar_url)
  const [books, setBooks] = useState<BookEntry[]>(coach.books_top)
  const [movies, setMovies] = useState<MovieEntry[]>(coach.movies_top)
  const [music, setMusic] = useState<MusicEntry[]>(coach.music_top)

  const [contacts, setContacts] = useState<ContactDraft>({
    email: savedContacts?.email ?? '',
    whatsapp: savedContacts?.whatsapp ?? '',
    telegram: savedContacts?.telegram ?? '',
    messenger_url: savedContacts?.messenger_url ?? '',
    linkedin_url: savedContacts?.linkedin_url ?? '',
    instagram: savedContacts?.instagram ?? '',
    other_label: savedContacts?.other_label ?? '',
    other_value: savedContacts?.other_value ?? '',
  })
  // Publiskās saites: ievadīto rādām tādu, kā saglabāts (pilna saite)
  const [social, setSocial] = useState<Record<SocialKind, string>>({
    instagram: coach.instagram_url ?? '',
    facebook: coach.facebook_url ?? '',
    linkedin: coach.linkedin_url ?? '',
    website: coach.website_url ?? '',
  })
  const [socialErrors, setSocialErrors] = useState<Partial<Record<SocialKind, string>>>({})
  const [seo, setSeo] = useState<SeoDraft>({
    meta_title: coach.meta_title ?? '',
    meta_description: coach.meta_description ?? '',
  })
  const [consent, setConsent] = useState(Boolean(savedContacts?.consent_at))
  const [format, setFormat] = useState<TeachingFormat>(coach.teaching_format)
  const [region, setRegion] = useState(coach.region_slug ?? 'none')
  const [city, setCity] = useState(coach.city ?? '')
  const [experiences, setExperiences] = useState<ExperienceKind[]>(
    coach.experience_kinds ?? []
  )

  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [dirty, setDirty] = useState(false)

  /*
   * Katra izmaiņa noņem "saglabāts" zīmi un ieslēdz brīdinājumu par
   * aiziešanu. Abas iet kopā — atsevišķi kāda no tām tiktu aizmirsta.
   */
  const markChanged = useCallback(() => {
    setSavedAt(null)
    setDirty(true)
  }, [])

  useUnsavedGuard(dirty, t('unsavedWarning'))

  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    markChanged()
  }

  /*
   * Četras izvēles, kas der visām nozarēm. ICF līmeņu te vairs nav:
   * keramiķim un psihologam tie neko nenozīmē, un praksē tos nebija
   * izvēlējies neviens — abi, kam sertifikāti ir, tos aprakstīja
   * zemāk esošajā brīvajā laukā.
   */
  const qualOptions = useMemo(
    () => [
      { value: 'certified', label: t('qualCertified') },
      { value: 'none', label: t('qualNone') },
      { value: 'studying', label: t('qualStudying') },
      { value: 'unknown', label: t('qualUnknown') },
    ],
    [t]
  )

  const formatOptions = useMemo(
    () => [
      { value: 'remote', label: t('formatRemote') },
      { value: 'in_person', label: t('formatInPerson') },
      { value: 'hybrid', label: t('formatHybrid') },
    ],
    [t]
  )

  // Secība pēc tā, cik daudz laika prasa — stundas, pusdiena, nedēļas, dienas
  const experienceOptions = useMemo(
    () => [
      { value: 'experience', label: t('expExperience') },
      { value: 'masterclass', label: t('expMasterclass') },
      { value: 'course', label: t('expCourse') },
      { value: 'retreat', label: t('expRetreat') },
    ],
    [t]
  )

  const regionOptions = useMemo(
    () => [{ value: 'none', label: t('regionNone') }, ...regions],
    [regions, t]
  )

  const tierOptions = useMemo(
    () => [
      { value: 'free', label: 'Bezmaksas' },
      { value: 'affordable', label: 'Pieejama' },
      { value: 'mid', label: 'Vidēja' },
      { value: 'premium', label: 'Augstākā' },
    ],
    []
  )

  /**
   * publishNow ļauj publicēt ar vienu klikšķi.
   *
   * Bez tā vajadzētu vispirms uzstādīt stāvokli un tad saukt save(), bet
   * React to atjauno vēlāk — save() vēl redzētu veco vērtību un profils
   * paliktu melnrakstā, kaut cilvēks nospieda "Publicēt".
   */
  async function save(publishNow?: boolean) {
    const requested = publishNow ?? draft.is_published
    // Var kļūt false, ja publicēt vēl nevar — tad saglabājam melnrakstu
    let willPublish = requested
    let blockedNotice: string | null = null
    // Kontaktu klātbūtne nav atsevišķs lauks formā — to aprēķinām no
    // ievadītā tieši pirms pārbaudes, lai stāvoklis nenovecotu
    const contactValues = {
      email: contacts.email || null,
      whatsapp: contacts.whatsapp || null,
      telegram: contacts.telegram || null,
      messenger_url: contacts.messenger_url || null,
      linkedin_url: contacts.linkedin_url || null,
      instagram: contacts.instagram || null,
      other_label: contacts.other_label || null,
      other_value: contacts.other_value || null,
    }
    const contactsFilled = Object.values(contactValues).some((v) => v !== null)
    const reachable =
      (consent && hasAnyContact(contactValues)) ||
      draft.calendly_url.trim() !== ''

    const checked = {
      ...draft,
      is_published: requested,
      has_contact: reachable,
      contacts_filled: contactsFilled,
      consent_given: consent,
    }

    /*
     * Saites pārbaudām pirms visa pārējā: nederīgu saiti saglabāt nevar,
     * un pārējās kļūdas cilvēks redzēs pēc tam, kad šo izlabos.
     */
    const socialResults = SOCIAL_KINDS.map((kind) => [kind, normalizeSocial(kind, social[kind])] as const)
    const socialFound = Object.fromEntries(
      socialResults.filter(([, r]) => r.error).map(([kind, r]) => [kind, t(r.error!)])
    ) as Partial<Record<SocialKind, string>>
    setSocialErrors(socialFound)
    if (Object.keys(socialFound).length > 0) {
      setSaveError(t('errSocial'))
      requestAnimationFrame(() => {
        document.querySelector('[data-field-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      return
    }
    const socialValues = Object.fromEntries(
      socialResults.map(([kind, r]) => [SOCIAL_COLUMNS[kind], r.url])
    ) as Record<(typeof SOCIAL_COLUMNS)[SocialKind], string | null>

    const found = validateProfile(checked)
    setErrors(found)
    if (hasErrors(found)) {
      /*
       * Konkrēti, ko trūkst — ne "aizpildi laukus ar kļūdu". Kļūdas ir
       * augstāk garā formā, un poga ir apakšā: cilvēks agrāk nospieda
       * "Publicēt", neko neredzēja un domāja, ka profils ir publicēts.
       */
      const missing = (
        [
          ['tagline', 'missingTagline'],
          ['niches', 'missingNiches'],
          ['session_languages', 'missingLanguages'],
          ['has_contact', 'missingContact'],
          ['consent_given', 'missingConsent'],
        ] as const
      )
        .filter(([key]) => key in found)
        .map(([, label]) => t(label))
      // Uz pirmo kļūdu, lai to var uzreiz izlabot
      requestAnimationFrame(() => {
        document
          .querySelector('[data-field-error]')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })

      /*
       * Publicēt nevar, bet tas nenozīmē, ka nedrīkst saglabāt. Agrāk
       * šeit bija return, un viss uzrakstītais palika tikai pārlūkā —
       * cilvēks aizvēra lapu, atgriezās, un profils bija tukšs (Inta
       * Zaļkalna, 4. okt.). Tagad, ja melnrakstam kļūdu nav, saglabājam
       * to un tikai publicēšanu atliekam.
       */
      /*
       * Arī kontakti bez piekrišanas atzīmes nedrīkst aizturēt pārējo:
       * tie tiek saglabāti, bet publiski nerādās (consent_at paliek null).
       *
       * Tikai profilam, kas vēl nav publisks. Publicētu profilu klusi
       * pārvērst melnrakstā, jo kāds izdzēsa īso aprakstu, būtu sliktāk —
       * tur kļūda aptur saglabāšanu, kā līdz šim.
       */
      const draftOk =
        !coach.is_published &&
        !hasErrors(
          validateProfile({ ...checked, is_published: false, contacts_filled: false })
        )

      if (!draftOk) {
        setSaveError(
          requested
            ? missing.length > 0
              ? t('publishMissing', { list: missing.join(', ') })
              : t('publishBlocked')
            : null
        )
        return
      }

      willPublish = false
      blockedNotice =
        missing.length > 0
          ? t(requested ? 'draftSavedMissing' : 'draftSavedNote', {
              list: missing.join(', '),
            })
          : t('publishBlocked')
    }

    setSaving(true)
    setSaveError(null)

    // Tukšas kultūras rindas nav ko glabāt
    const cleanBooks = books.filter((b) => b.title.trim() !== '')
    const cleanMovies = movies.filter((m) => m.title.trim() !== '')
    const cleanMusic = music.filter((m) => m.artist.trim() !== '')

    const supabase = createClient()
    const { error } = await supabase
      .from('coach_profiles')
      .update({
        slug: draft.slug.trim(),
        full_name: draft.full_name.trim(),
        tagline: draft.tagline.trim() || null,
        // Bez neredzamām rakstzīmēm no telefona (rādās kā "OBJ")
        bio: cleanText(draft.bio).trim() || null,
        /*
         * avatar_url te apzināti nav. Bildi profilā ieraksta pats
         * AvatarUpload uzreiz pēc augšupielādes. Ja to rakstītu arī
         * forma, vecā cilnē vai otrā ierīcē atvērts redaktors ar
         * saglabāšanu atjaunotu jau izdzēsta faila adresi, un profilā
         * paliktu salauzta bilde.
         */
        qualification: qualification === 'unknown' ? null : qualification,
        cert_note: certNote.trim() || null,
        years_experience:
          draft.years_experience.trim() === ''
            ? null
            : Number(draft.years_experience),
        session_languages: draft.session_languages,
        price_tier: priceTier,
        price_from:
          draft.price_from.trim() === '' ? null : Number(draft.price_from),
        price_to: draft.price_to.trim() === '' ? null : Number(draft.price_to),
        niches: draft.niches,
        teaching_format: format,
        region_slug: region === 'none' ? null : region,
        city: city.trim() || null,
        experience_kinds: experiences,
        meta_title: seo.meta_title.trim() || null,
        meta_description: seo.meta_description.trim() || null,
        calendly_url: draft.calendly_url.trim() || null,
        ...socialValues,
        books_top: cleanBooks,
        movies_top: cleanMovies,
        music_top: cleanMusic,
        is_published: willPublish,
      })
      .eq('user_id', userId)

    setSaving(false)

    if (error) {
      console.error('Profila saglabāšana neizdevās:', error.message)

      /*
       * Datubāzei ir savi ierobežojumi blakus priekšpuses pārbaudēm.
       * Ja tie nostrādā, cilvēkam jāzina, kurš tieši — "saglabāšana
       * neizdevās" liek domāt, ka vainīgs serveris, un viņš mēģina to
       * pašu vēl piecas reizes.
       */
      if (error.code === '23505') {
        // Unikalitātes pārkāpums, praksē vienmēr aizņemts slug
        setErrors({ slug: t('slugTaken') })
        setSaveError(null)
      } else if (error.code === '23514') {
        setSaveError(t('errTooLong'))
      } else if (error.code === 'P0004') {
        setSaveError(t('errUnknownNiche'))
      } else {
        setSaveError(`${t('saveError')} (${error.message})`)
      }
      return
    }

    /*
     * Lomu te vairs neliekam — to dara datubāzes trigeris, kad
     * is_published kļūst true. Tā tas nostrādā arī tad, kad profilu
     * publicē administrators no paneļa, nevis cilvēks pats.
     */

    // Kontakti dzīvo atsevišķā tabulā, tāpēc atsevišķs upsert.
    // consent_at glabā datumu, nevis boolean — lai vēlāk var pierādīt,
    // kad tieši cilvēks piekrita.
    const { error: contactError } = await supabase
      .from('coach_contacts')
      .upsert({
        coach_id: coach.id,
        ...contactValues,
        consent_at: consent
          ? (savedContacts?.consent_at ?? new Date().toISOString())
          : null,
      })

    if (contactError) {
      console.error('Kontaktu saglabāšana neizdevās:', contactError.message)
      setSaveError(t('saveError'))
      return
    }

    setSocial({
      instagram: socialValues.instagram_url ?? '',
      facebook: socialValues.facebook_url ?? '',
      linkedin: socialValues.linkedin_url ?? '',
      website: socialValues.website_url ?? '',
    })
    setBooks(cleanBooks)
    setMovies(cleanMovies)
    setMusic(cleanMusic)
    setSavedAt(Date.now())
    setDirty(false)
    if (blockedNotice) setSaveError(blockedNotice)
    /*
     * Statuss mainās tikai tad, kad datubāze to tiešām saglabājusi. Agrāk
     * poga to pārslēdza jau pirms pārbaudes — ja trūka lauku, profils
     * palika melnrakstā, bet ekrānā rakstīja "Publicēts".
     */
    setDraft((current) => ({ ...current, is_published: willPublish }))
    // "Mans profils" izvēlnēs: publicēts vai ne, un varbūt cita adrese
    window.dispatchEvent(new Event(ACCOUNT_CHANGED))

    /*
     * Publiskā lapa ir statiska ar ISR. Bez šī izmaiņas tur parādītos
     * tikai pēc minūtes, un cilvēks, kurš tikko saglabāja un uzreiz
     * atvēra savu profilu, redzētu veco versiju.
     *
     * Ja neizdodas, klusējam: profils ir saglabāts, un lapa atjaunosies
     * pati pēc minūtes. Kļūdas paziņojums te maldinātu.
     */
    try {
      await fetch('/api/revalidate-profile', {
        method: 'POST',
        body: JSON.stringify({
          ownProfile: true,
          // Iepriekšējais stāvoklis no servera — lai atjaunotos arī lapas,
          // no kurām profils tikko pazuda (cita tēma, vieta vai adrese)
          wasPublished: coach.is_published,
          previous: {
            slug: coach.slug,
            niches: coach.niches,
            region_slug: coach.region_slug,
          },
        }),
      })
    } catch (refreshError) {
      console.error('Publiskās lapas atsvaidzināšana:', refreshError)
    }

    router.refresh()
  }

  /*
   * Vai ir kas publicējams. Tukšam, tikko atvērtam profilam apakšā
   * esošais paziņojums būtu tikai bakstīšana — cilvēks vēl nav neko
   * uzrakstījis.
   */
  const started =
    draft.tagline.trim() !== '' ||
    draft.bio.trim() !== '' ||
    draft.niches.length > 0

  return (
    <div className="flex flex-col gap-6">
      {/*
        Publicēšanas ķeksītis ir formas pašā apakšā, atsevišķā sadaļā.
        Inese aizpildīja visu — aprakstu, bio, četras nozares, bildi,
        kontaktus ar piekrišanu, pat Calendly — saglabāja un aizgāja.
        Profils palika melnrakstā, un viņa to neuzzināja: vienīgā zīme
        bija maza pelēka plāksnīte lapas galā.

        Tāpēc tas pats teikums lapas augšā, kur to nevar nepamanīt, un
        poga, kas izdara to pašu, kas ķeksītis.
      */}
      {!draft.is_published && started && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gold/40 bg-gold/10 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-cream">{t('draftNoticeTitle')}</p>
            <p className="mt-1 text-sm leading-relaxed text-mist">
              {t('draftNoticeBody')}
            </p>
          </div>
          <Button
            type="button"
            className="h-11 gap-2 px-5"
            disabled={saving}
            onClick={() => {
              set('is_published', true)
              void save(true)
            }}
          >
            {saving ? t('saving') : t('publishToggle')}
          </Button>
        </div>
      )}

      <Section title={t('sectionBasics')}>
        <AvatarUpload
          userId={userId}
          value={avatarUrl}
          fallback={initials(draft.full_name || '?')}
          // Bilde jau saglabāta profilā (AvatarUpload) — forma nav "mainīta"
          onChange={(url) => setAvatarUrl(url)}
        />

        <Field label={t('fullName')} htmlFor="full_name" error={errors.full_name}>
          <Input
            id="full_name"
            value={draft.full_name}
            onChange={(event) => set('full_name', event.target.value)}
            className="bg-ink"
          />
        </Field>

        <Field
          label={t('slug')}
          htmlFor="slug"
          hint={t('slugHint')}
          error={errors.slug}
        >
          <div className="flex items-center gap-1 rounded-lg border border-input bg-ink px-3">
            <span className="shrink-0 text-sm text-mist">mentorme.lv/</span>
            <Input
              id="slug"
              value={draft.slug}
              maxLength={60}
              onChange={(event) =>
                set('slug', event.target.value.toLowerCase().replace(/\s+/g, '-'))
              }
              className="h-10 border-0 bg-transparent px-0 focus-visible:ring-0"
            />
          </div>
        </Field>

        <Field
          label={t('tagline')}
          htmlFor="tagline"
          hint={t('taglineHint')}
          error={errors.tagline}
        >
          <Input
            id="tagline"
            value={draft.tagline}
            maxLength={120}
            onChange={(event) => set('tagline', event.target.value)}
            className="bg-ink"
          />
        </Field>

        <Field
          label={t('bio')}
          htmlFor="bio"
          hint={t('bioHint')}
          error={errors.bio}
        >
          <Textarea
            id="bio"
            rows={8}
            value={draft.bio}
            maxLength={4000}
            onChange={(event) => set('bio', event.target.value)}
            className="bg-ink"
          />
        </Field>
      </Section>

      <Section title={t('sectionProfessional')}>
        <Field label={t('qualification')} hint={t('qualHint')}>
          <Select
            items={qualOptions}
            value={qualification}
            onValueChange={(next) => {
              setQualification(String(next) as QualificationLevel | 'unknown')
              markChanged()
            }}
          >
            <SelectTrigger className="h-10 w-full bg-ink">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {qualOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {/*
          Faila augšupielādes vietā apraksts. Pārbaudīt sertifikātu
          administrators tik un tā varēja tikai sarakstoties — fails to
          neatviegloja, bet aizņēma līdz 5 MB no viena cilvēka.
        */}
        <Field label={t('certNote')} hint={t('certNoteHint')} htmlFor="cert_note">
          <Textarea
            id="cert_note"
            rows={3}
            maxLength={400}
            value={certNote}
            onChange={(event) => {
              setCertNote(event.target.value)
              markChanged()
            }}
            className="bg-ink"
          />
        </Field>

        <Field
          label={t('yearsExperience')}
          htmlFor="years"
          error={errors.years_experience}
        >
          <Input
            id="years"
            type="number"
            min={0}
            max={80}
            value={draft.years_experience}
            onChange={(event) => set('years_experience', event.target.value)}
            className="w-32 bg-ink"
          />
        </Field>

        <Field label={t('languages')} error={errors.session_languages}>
          <ChipPicker
            label={t('languages')}
            options={LANGUAGE_OPTIONS}
            selected={draft.session_languages}
            onChange={(next) => set('session_languages', next)}
          />
        </Field>
      </Section>

      <Section title={t('sectionPricing')}>
        <Field label={t('priceTier')}>
          <Select
            items={tierOptions}
            value={priceTier}
            onValueChange={(next) => setPriceTier(String(next) as PriceTier)}
          >
            <SelectTrigger className="h-10 w-full bg-ink">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tierOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <div className="flex flex-wrap gap-4">
          <Field
            label={t('priceFrom')}
            htmlFor="price_from"
            error={errors.price_from}
          >
            <Input
              id="price_from"
              type="number"
              min={0}
              value={draft.price_from}
              onChange={(event) => set('price_from', event.target.value)}
              className="w-32 bg-ink"
            />
          </Field>
          <Field label={t('priceTo')} htmlFor="price_to" error={errors.price_to}>
            <Input
              id="price_to"
              type="number"
              min={0}
              value={draft.price_to}
              onChange={(event) => set('price_to', event.target.value)}
              className="w-32 bg-ink"
            />
          </Field>
        </div>
        <p className="-mt-2 text-xs text-mist">{t('priceHint')}</p>
      </Section>

      <Section title={t('sectionFields')}>
        <Field label={t('sectionFields')} hint={t('nichesHint')} error={errors.niches}>
          <ChipPicker
            label={t('sectionFields')}
            options={categories}
            selected={draft.niches}
            onChange={(next) => set('niches', next)}
            max={MAX_NICHES}
          />
          {/*
            Pie četrām tēmām pārējās kļūst pelēkas, un bez paskaidrojuma
            izskatās, ka jaunu tēmu pievienot nevar vispār.
          */}
          <p className="mt-2 text-xs text-mist">
            {draft.niches.length >= MAX_NICHES
              ? t('nichesFull', { max: MAX_NICHES })
              : t('nichesCount', { count: draft.niches.length, max: MAX_NICHES })}
          </p>
        </Field>
        <TopicSuggest userId={coach.user_id} />
      </Section>

      <Section title={t('sectionWhere')}>
        <Field label={t('teachingFormat')}>
          <Select
            items={formatOptions}
            value={format}
            onValueChange={(next) => {
              setFormat(String(next) as TeachingFormat)
              markChanged()
            }}
          >
            <SelectTrigger className="h-10 w-full bg-ink">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {formatOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label={t('region')} hint={t('regionHint')}>
          <Select
            items={regionOptions}
            value={region}
            onValueChange={(next) => {
              setRegion(String(next))
              markChanged()
            }}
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

        <Field label={t('city')} htmlFor="city" hint={t('cityHint')}>
          <Input
            id="city"
            value={city}
            maxLength={80}
            placeholder="Talsi"
            onChange={(event) => {
              setCity(event.target.value)
              markChanged()
            }}
            className="bg-ink"
          />
        </Field>

        <Field label={t('experienceKind')} hint={t('experienceHint')}>
          <ChipPicker
            label={t('experienceKind')}
            options={experienceOptions}
            selected={experiences}
            onChange={(next) => {
              setExperiences(next as ExperienceKind[])
              markChanged()
            }}
          />
        </Field>
      </Section>

      <Section title={t('sectionBooking')}>
        <Field
          label={t('calendly')}
          htmlFor="calendly"
          hint={t('calendlyHint')}
          error={errors.calendly_url}
        >
          <Input
            id="calendly"
            type="url"
            inputMode="url"
            placeholder="https://calendly.com/tavs-vards/15min"
            value={draft.calendly_url}
            onChange={(event) => set('calendly_url', event.target.value)}
            className="bg-ink"
          />
        </Field>
      </Section>

      <Section title={t('sectionSocial')}>
        <p className="-mt-2 text-sm leading-relaxed text-mist">{t('socialLead')}</p>
        {SOCIAL_KINDS.map((kind) => (
          <Field
            key={kind}
            label={t(`social_${kind}`)}
            htmlFor={`social-${kind}`}
            error={socialErrors[kind]}
          >
            <Input
              id={`social-${kind}`}
              inputMode="url"
              autoComplete="off"
              placeholder={t(`social_${kind}Placeholder`)}
              value={social[kind]}
              onChange={(event) => {
                setSocial((current) => ({ ...current, [kind]: event.target.value }))
                markChanged()
              }}
              className="bg-ink"
            />
          </Field>
        ))}
      </Section>

      <Section title={t('sectionContacts')}>
        <ContactsSection
          contacts={contacts}
          onChange={(next) => {
            setContacts(next)
            markChanged()
          }}
          consent={consent}
          onConsent={(next) => {
            setConsent(next)
            markChanged()
          }}
          consentError={errors.consent_given}
        />
      </Section>

      <Section title={t('sectionCulture')}>
        <CultureEditor
          books={books}
          movies={movies}
          music={music}
          onBooks={(next) => {
            setBooks(next)
            markChanged()
          }}
          onMovies={(next) => {
            setMovies(next)
            markChanged()
          }}
          onMusic={(next) => {
            setMusic(next)
            markChanged()
          }}
        />
      </Section>

      <Section title={t('sectionSeo')}>
        <SeoSection
          seo={seo}
          onChange={(next) => {
            setSeo(next)
            markChanged()
          }}
          slug={draft.slug || coach.slug}
          fallbackTitle={`${draft.full_name || coach.full_name}${
            draft.tagline ? ` — ${draft.tagline}` : ''
          }`}
          fallbackDescription={
            draft.bio.trim().slice(0, 155) ||
            `${draft.full_name || coach.full_name} MentorMe.lv`
          }
        />
      </Section>

      {/*
        Ķeksīša te vairs nav.
        
        Agrāk publicēšana bija ķeksītis šajā sadaļā, bet saglabāšana —
        poga lapas apakšā. Divas atsevišķas darbības divās vietās, un
        cilvēks, kurš nospieda tikai "Saglabāt", palika melnrakstā,
        nesaprotot, kas vēl trūkst. Tagad izvēle stāv turpat, kur poga.

        Šī sadaļa rāda stāvokli un ļauj profilu paņemt atpakaļ.
      */}
      <Section title={t('sectionPublish')}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <Badge variant={draft.is_published ? 'default' : 'outline'}>
              {draft.is_published ? t('statusLive') : t('statusDraft')}
            </Badge>
            <p className="mt-2 text-xs leading-relaxed text-mist">
              {draft.is_published ? t('publishHint') : t('draftHint')}
            </p>
          </div>

          {draft.is_published && (
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={saving}
              onClick={() => void save(false)}
            >
              {t('unpublish')}
            </Button>
          )}

          {errors.has_contact && (
            <p data-field-error className="w-full text-xs text-coral">
              {errors.has_contact}
            </p>
          )}
        </div>
      </Section>

      {/* Saglabāšanas josla pielīp apakšā, lai garā formā nav jāritina */}
      <div className="sticky bottom-0 -mx-6 flex flex-wrap items-center gap-3 border-t border-hairline bg-ink/90 px-6 py-4 backdrop-blur-lg">
        {/*
          Nepublicētam profilam divas pogas, ne viena. Publicēšana ir
          lēmums, un to pieņem tajā pašā mirklī, kad saglabā — nevis
          atsevišķā sadaļā, kuru līdz beigām neviens neizritina.
        */}
        {draft.is_published ? (
          <Button
            type="button"
            className="h-11 gap-2 px-6"
            disabled={saving}
            onClick={() => save()}
          >
            <Save className="size-4" />
            {saving ? t('saving') : t('save')}
          </Button>
        ) : (
          <>
            <Button
              type="button"
              className="h-11 gap-2 px-6"
              disabled={saving}
              onClick={() => void save(true)}
            >
              <Save className="size-4" />
              {saving ? t('saving') : t('saveAndPublish')}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={saving}
              onClick={() => save(false)}
            >
              {t('saveAsDraft')}
            </Button>
          </>
        )}

        {coach.is_published && (
          /*
            Tajā pašā cilnē. Jaunā cilnē telefonā cilvēks palika profilā
            un nezināja, ka redaktors ir otrā cilnē. Tagad profilā ir
            poga "Rediģēt profilu", un nesaglabātas izmaiņas sargā
            useUnsavedGuard.
          */
          <LinkButton
            href={`/${coach.slug}`}
            variant="ghost"
            className="h-11 text-mist hover:text-cream"
          >
            {t('viewPublic')}
            <ExternalLink className="size-3.5" />
          </LinkButton>
        )}

        <span aria-live="polite" className="text-sm">
          {saveError && <span className="text-coral">{saveError}</span>}
          {!saveError && savedAt && <span className="text-gold">{t('saved')}</span>}
        </span>
      </div>
    </div>
  )
}
