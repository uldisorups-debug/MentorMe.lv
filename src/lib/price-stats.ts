/**
 * Cenu statistika no profiliem: tīrā daļa bez datubāzes, lai to var
 * pārbaudīt testos.
 *
 * Lapā /cenas tā atbild uz "cik maksā koučs", ar mūsu pašu skaitļiem.
 * Tādus datus citē gan Google, gan AI rīki: tie ir unikāli, nevis
 * pārrakstīti no citurienes.
 *
 * Skaitām sākumcenu (price_from), jo tā ir viena nodarbība vai
 * konsultācija. Virs MAX_SESSION_PRICE parasti ir kursa vai retrīta cena,
 * nevis sesijas, un tā sabojātu mediānu, tāpēc tādas neņemam.
 */

export const MAX_SESSION_PRICE = 300

/** Cik profilu ar cenu vajag, lai rindu vispār rādītu. */
export const MIN_SAMPLE = 3

export type PricedProfile = {
  price_from: number | null
  price_tier: string | null
  is_background?: boolean | null
}

export type PriceStats = {
  /** Profili kopā šajā grupā */
  profiles: number
  /** No tiem ar sesijas cenu */
  priced: number
  /** Bezmaksas */
  free: number
  median: number | null
  /** 25. un 75. procentile: "visbiežāk no ... līdz ..." */
  low: number | null
  high: number | null
  min: number | null
  max: number | null
}

/** Lineārā interpolācija starp kaimiņiem, tāpat kā percentile_cont. */
export function percentile(sorted: number[], p: number): number | null {
  if (sorted.length === 0) return null
  const index = (sorted.length - 1) * p
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  const value = sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower)
  return Math.round(value)
}

export function priceStats(profiles: PricedProfile[]): PriceStats {
  const visible = profiles.filter((p) => !p.is_background)
  const prices = visible
    .map((p) => p.price_from)
    .filter((price): price is number => typeof price === 'number' && price > 0 && price <= MAX_SESSION_PRICE)
    .sort((a, b) => a - b)

  return {
    profiles: visible.length,
    priced: prices.length,
    free: visible.filter((p) => p.price_tier === 'free').length,
    median: percentile(prices, 0.5),
    low: percentile(prices, 0.25),
    high: percentile(prices, 0.75),
    min: prices[0] ?? null,
    max: prices[prices.length - 1] ?? null,
  }
}

/** "40 €" vai "40-60 €"; ja abi vienādi, tikai viens skaitlis. */
export function euroRange(low: number | null, high: number | null): string {
  if (low === null || high === null) return '-'
  return low === high ? `${low} €` : `${low}-${high} €`
}

/**
 * Cenu fakti tekstiem ("visbiežāk 30-76 €, vidēji 50 €"). null, ja
 * profilu ar cenu ir par maz, lai skaitlis kaut ko nozīmētu: tad teksts
 * cenu nesauc, nevis izdomā.
 */
export type PriceFacts = { range: string; median: number; priced: number } | null

export function priceFacts(profiles: PricedProfile[]): PriceFacts {
  const stats = priceStats(profiles)
  if (stats.priced < MIN_SAMPLE || stats.median === null) return null
  return { range: euroRange(stats.low, stats.high), median: stats.median, priced: stats.priced }
}
