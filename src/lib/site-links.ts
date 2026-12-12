/**
 * MentorMe.lv profili citur. Vienuviet, jo tos lieto gan kājene, gan
 * Google strukturētie dati (Organization.sameAs) — ja adrese mainās,
 * tai jāmainās abās vietās reizē.
 *
 * Publiskā adrese bez ?viewAsMember un /admin/...: tos redz tikai lapas
 * administrators, pārējiem tie neko nedod.
 */
export const LINKEDIN_URL = 'https://www.linkedin.com/company/mentorme-lv/'

/**
 * MentorMe.lv Facebook lapa un Google uzņēmuma profils. Pašlaik nav,
 * tāpēc tukši: Organization.sameAs tos neiekļauj. Kad būs, ieraksti
 * publisko adresi šeit, un tā parādīsies strukturētajos datos.
 */
export const FACEBOOK_URL = ''
export const GOOGLE_BUSINESS_URL = ''

/** Visas organizācijas adreses citur, bez tukšajām. */
export const ORGANIZATION_SAME_AS = [LINKEDIN_URL, FACEBOOK_URL, GOOGLE_BUSINESS_URL].filter(
  (url) => url.trim() !== ''
)
