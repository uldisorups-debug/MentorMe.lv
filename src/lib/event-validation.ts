/**
 * Pasākuma pārbaudes. Bez importiem, lai testējams atsevišķi.
 *
 * Kļūdas ir atslēgas tulkojumiem (EventEditor.err*), nevis teksts:
 * redaktors ir trīs valodās.
 */

export type EventDraft = {
  kind: 'experience' | 'masterclass' | 'course' | 'retreat'
  title: string
  summary: string
  description: string
  starts_on: string
  ends_on: string
  start_time: string
  register_by: string
  attendance: 'in_person' | 'online'
  country: string
  city: string
  venue: string
  region_slug: string
  price_from: string
  price_to: string
  capacity: string
  languages: string[]
  niches: string[]
  image_url: string | null
  is_cancelled: boolean
  is_sold_out: boolean
}

export type EventErrorKey =
  | 'errTitle'
  | 'errSummary'
  | 'errDescriptionShort'
  | 'errDescriptionLong'
  | 'errDate'
  | 'errEndBeforeStart'
  | 'errTooLong'
  | 'errPast'
  | 'errTime'
  | 'errRegisterBy'
  | 'errCity'
  | 'errCountry'
  | 'errPrice'
  | 'errPriceOrder'
  | 'errCapacity'
  | 'errNiches'
  | 'errLanguages'

export type EventErrors = Partial<Record<keyof EventDraft, EventErrorKey>>

export const TITLE_MIN = 5
export const TITLE_MAX = 120
export const SUMMARY_MIN = 30
export const SUMMARY_MAX = 300
/** Mazāk par šo meklētājs uzskata par tukšu lapu, un cilvēks neko neuzzina. */
export const DESCRIPTION_MIN = 150
export const DESCRIPTION_MAX = 6000
/** Kurss var ilgt mēnešus, bet ne ilgāk par gadu. */
export const MAX_DURATION_DAYS = 366
export const MAX_NICHES = 3

const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/
const COUNTRY = /^[A-Z]{2}$/

function validDate(value: string): boolean {
  if (!DATE.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function wholeNumber(value: string): number | null | 'bad' {
  const trimmed = value.trim()
  if (trimmed === '') return null
  if (!/^\d+$/.test(trimmed)) return 'bad'
  return Number(trimmed)
}

/**
 * publishing: publicējot prasām pilnu aprakstu un nākotnes datumu.
 * Melnrakstu var saglabāt arī nepabeigtu.
 */
export function validateEvent(
  draft: EventDraft,
  options: { publishing: boolean; today: string }
): EventErrors {
  const errors: EventErrors = {}

  const title = draft.title.trim()
  if (title.length < TITLE_MIN || title.length > TITLE_MAX) errors.title = 'errTitle'

  const summary = draft.summary.trim()
  if (summary.length > SUMMARY_MAX || (options.publishing && summary.length < SUMMARY_MIN)) {
    errors.summary = 'errSummary'
  }

  const description = draft.description.trim()
  if (description.length > DESCRIPTION_MAX) errors.description = 'errDescriptionLong'
  else if (options.publishing && description.length < DESCRIPTION_MIN) {
    errors.description = 'errDescriptionShort'
  }

  if (!validDate(draft.starts_on)) errors.starts_on = 'errDate'
  if (!validDate(draft.ends_on)) errors.ends_on = 'errDate'
  if (!errors.starts_on && !errors.ends_on) {
    if (draft.ends_on < draft.starts_on) errors.ends_on = 'errEndBeforeStart'
    else {
      const days =
        (Date.parse(`${draft.ends_on}T00:00:00Z`) - Date.parse(`${draft.starts_on}T00:00:00Z`)) /
        86400000
      if (days > MAX_DURATION_DAYS) errors.ends_on = 'errTooLong'
      else if (options.publishing && draft.ends_on < options.today) errors.ends_on = 'errPast'
    }
  }

  if (draft.start_time.trim() !== '' && !TIME.test(draft.start_time.trim())) {
    errors.start_time = 'errTime'
  }

  if (draft.register_by.trim() !== '') {
    if (!validDate(draft.register_by)) errors.register_by = 'errDate'
    else if (validDate(draft.ends_on) && draft.register_by > draft.ends_on) {
      errors.register_by = 'errRegisterBy'
    }
  }

  if (draft.attendance === 'in_person') {
    if (!COUNTRY.test(draft.country)) errors.country = 'errCountry'
    const city = draft.city.trim()
    if (city.length > 80 || (options.publishing && city.length < 2)) errors.city = 'errCity'
  }

  const from = wholeNumber(draft.price_from)
  const to = wholeNumber(draft.price_to)
  if (from === 'bad' || (typeof from === 'number' && from > 100000)) errors.price_from = 'errPrice'
  if (to === 'bad' || (typeof to === 'number' && to > 100000)) errors.price_to = 'errPrice'
  if (typeof from === 'number' && typeof to === 'number' && to < from && !errors.price_to) {
    errors.price_to = 'errPriceOrder'
  }

  const capacity = wholeNumber(draft.capacity)
  if (capacity === 'bad' || capacity === 0 || (typeof capacity === 'number' && capacity > 10000)) {
    errors.capacity = 'errCapacity'
  }

  if (draft.niches.length > MAX_NICHES || (options.publishing && draft.niches.length === 0)) {
    errors.niches = 'errNiches'
  }

  if (options.publishing && draft.languages.length === 0) errors.languages = 'errLanguages'

  return errors
}

export function hasEventErrors(errors: EventErrors): boolean {
  return Object.keys(errors).length > 0
}

/** Formas vērtības datubāzes rindai. Tukšs teksts kļūst par null. */
export function eventDraftToRow(draft: EventDraft) {
  const text = (value: string) => (value.trim() === '' ? null : value.trim())
  const number = (value: string) => (value.trim() === '' ? null : Number(value.trim()))
  const inPerson = draft.attendance === 'in_person'
  return {
    kind: draft.kind,
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    description: draft.description.trim(),
    starts_on: draft.starts_on,
    ends_on: draft.ends_on,
    start_time: text(draft.start_time),
    register_by: text(draft.register_by),
    attendance: draft.attendance,
    country: inPerson ? draft.country : 'LV',
    city: inPerson ? text(draft.city) : null,
    venue: inPerson ? text(draft.venue) : null,
    // Reģions tikai Latvijai: pēc tā pasākums parādās /vieta lapās
    region_slug: inPerson && draft.country === 'LV' ? text(draft.region_slug) : null,
    price_from: number(draft.price_from),
    price_to: number(draft.price_to),
    capacity: number(draft.capacity),
    languages: draft.languages,
    niches: draft.niches,
    image_url: draft.image_url,
    is_cancelled: draft.is_cancelled,
    is_sold_out: draft.is_sold_out,
  }
}
