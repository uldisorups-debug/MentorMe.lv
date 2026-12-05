/**
 * Pieteikšanās formas kopīgās lietas, ko lieto gan lapa (serveris), gan
 * forma (pārlūks). Nedrīkst atrasties 'use client' failā: serverī no tāda
 * faila var importēt komponentes, bet ne parastas vērtības.
 */

export type Mode = 'signin' | 'signup' | 'forgot'

/** Kļūdas, ko servera forma (/auth/email) var atnest adreses parametrā */
export const FORM_ERRORS = [
  'emailInvalid',
  'passwordShort',
  'errInvalidCredentials',
  'errAlreadyRegistered',
  'errNotConfirmed',
  'errRateLimited',
  'errWeakPassword',
  'errGeneric',
] as const
export type FormError = (typeof FORM_ERRORS)[number]

export function formError(value: string): FormError | null {
  return (FORM_ERRORS as readonly string[]).includes(value) ? (value as FormError) : null
}

export function formMode(value: string): Mode | null {
  return value === 'signin' || value === 'signup' || value === 'forgot' ? value : null
}
