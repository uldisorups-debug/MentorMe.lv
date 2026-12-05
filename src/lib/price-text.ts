/**
 * Kuru cenas tekstu rādīt kartītē un profilā.
 *
 * Cilvēki aizpilda tikai vienu no laukiem: "no 30" vai "līdz 20".
 * Agrāk summa parādījās tikai tad, ja bija "no" lauks, tāpēc "līdz 20 €"
 * pazuda un vietā palika vispārīgs "Pieejama". 0 skaitām kā neaizpildītu.
 *
 * Tīrā daļa bez Next, lai to var pārbaudīt testos.
 */

export type PriceAmount =
  | { key: 'range'; values: { from: number; to: number } }
  | { key: 'exact'; values: { from: number } }
  | { key: 'from'; values: { from: number } }
  | { key: 'upTo'; values: { to: number } }

function positive(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : null
}

export function priceAmount(
  priceFrom: number | null | undefined,
  priceTo: number | null | undefined,
): PriceAmount | null {
  const from = positive(priceFrom)
  const to = positive(priceTo)

  if (from !== null && to !== null) {
    if (to > from) return { key: 'range', values: { from, to } }
    if (to === from) return { key: 'exact', values: { from } }
    return { key: 'from', values: { from } }
  }
  if (from !== null) return { key: 'from', values: { from } }
  if (to !== null) return { key: 'upTo', values: { to } }
  return null
}
