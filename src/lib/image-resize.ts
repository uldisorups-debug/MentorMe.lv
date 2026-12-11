/**
 * Bilžu samazināšana pārlūkā, pirms tās aiziet uz serveri.
 *
 * Trīs iemesli, un visi ir īsti:
 *
 * 1. Krātuve. Telefona foto ir 3–5 MB. Pēc samazināšanas — ap 120 KB.
 *    Vienā bezmaksas gigabaitā tas ir starpība starp 500 un 8000 profiliem.
 *
 * 2. Lietotājs. Bez šī parasts telefona foto pārsniedz 2 MB robežu un
 *    tiek noraidīts. Cilvēks nesaprot, kāpēc, un profils paliek bez sejas.
 *
 * 3. Privātums. Telefona foto nes līdzi EXIF datus, tostarp GPS
 *    koordinātes — tur, kur bilde uzņemta. Pārzīmēšana caur canvas tos
 *    nokniebj visus. Cilvēks, kurš ieliek savu bildi, nav parakstījies
 *    zem tā, ka mēs zinām viņa mājas adresi.
 */

/**
 * Garākā mala pēc samazināšanas. Avatārs lapā tiek rādīts līdz 96 px —
 * 320 der arī trīskāršas blīvuma ekrānam (96 × 3 = 288).
 *
 * Bija 640. Kopš bildes vairs neiet caur Vercel optimizāciju (sk.
 * next.config.ts), pārlūks lejuplādē tieši šo failu, tāpēc mazāks fails
 * nozīmē ātrāku lapu, īpaši telefonā ar 30 kartītēm.
 */
export const MAX_DIMENSION = 320

/** Cik lielu failu vispār pieņemam pirms atkodēšanas. */
export const MAX_INPUT_BYTES = 25 * 1024 * 1024

const QUALITY = 0.82

export type ResizeFailure = 'not-an-image' | 'input-too-large' | 'decode-failed'

export type ResizeResult =
  | { ok: true; file: File; before: number; after: number }
  | { ok: false; error: ResizeFailure }

/**
 * Jaunais izmērs, saglabājot proporcijas.
 *
 * Mazāku bildi nepalielinām — no tā kvalitāte neuzlabotos, tikai fails
 * kļūtu lielāks.
 */
export function fitWithin(
  width: number,
  height: number,
  max: number = MAX_DIMENSION
): { width: number; height: number } {
  const longest = Math.max(width, height)
  if (longest <= max) return { width, height }

  const scale = max / longest
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

/** Faila nosaukums ar jauno paplašinājumu. */
export function renameFor(original: string, mimeType: string): string {
  const ext = mimeType === 'image/webp' ? 'webp' : 'jpg'
  const base = original.replace(/\.[^.]+$/, '') || 'attels'
  return `${base}.${ext}`
}

function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

type Decoded = {
  image: CanvasImageSource
  width: number
  height: number
  release: () => void
}

/*
 * Bildes atkodēšana ar rezerves ceļu.
 *
 * createImageBitmap ar imageOrientation vecākā Safari (iOS 16.0 u.c.)
 * met kļūdu, un speciāliste ar tādu iPhone redzēja "Šo attēlu neizdevās
 * nolasīt" pie katras bildes. Tad atkodējam caur parastu <img>: Safari to
 * pagriež pēc EXIF pats, un canvas zīmē jau pagrieztu bildi.
 */
async function decode(file: File): Promise<Decoded | null> {
  if (typeof createImageBitmap === 'function') {
    try {
      // imageOrientation: telefona bildes bieži ir pagrieztas, un pagrieziens
      // dzīvo EXIF datos, kurus mēs tūlīt izmetīsim. Jāpielieto tagad.
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { image: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() }
    } catch {
      // Ejam uz rezerves ceļu
    }
  }

  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.decoding = 'async'
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('decode'))
      image.src = url
    })
    const width = image.naturalWidth
    const height = image.naturalHeight
    if (!width || !height) {
      URL.revokeObjectURL(url)
      return null
    }
    return { image, width, height, release: () => URL.revokeObjectURL(url) }
  } catch {
    URL.revokeObjectURL(url)
    return null
  }
}

/**
 * Pasākuma bildei: kartītē ap 400 px, pasākuma lapā līdz 1200 px plata,
 * Google un sociālo tīklu priekšskatījumam vajag vismaz 1200 px.
 */
export const EVENT_MAX_DIMENSION = 1600

export async function shrinkImage(
  file: File,
  max: number = MAX_DIMENSION
): Promise<ResizeResult> {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'not-an-image' }
  }
  // Pārbaudām pirms atkodēšanas: milzīgs fails pārlūku iekārtu uz vietas
  if (file.size > MAX_INPUT_BYTES) {
    return { ok: false, error: 'input-too-large' }
  }

  const source = await decode(file)
  if (!source) return { ok: false, error: 'decode-failed' }

  const { width, height } = fitWithin(source.width, source.height, max)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) {
    source.release()
    return { ok: false, error: 'decode-failed' }
  }

  context.drawImage(source.image, 0, 0, width, height)
  source.release()

  // WebP ir mazāks pie tās pašas kvalitātes. Ja pārlūks to neprot,
  // toBlob klusi atdod PNG — tad labāk paši lūdzam JPEG.
  let blob = await toBlob(canvas, 'image/webp', QUALITY)
  if (!blob || blob.type !== 'image/webp') {
    blob = await toBlob(canvas, 'image/jpeg', QUALITY)
  }
  if (!blob) return { ok: false, error: 'decode-failed' }

  return {
    ok: true,
    file: new File([blob], renameFor(file.name, blob.type), {
      type: blob.type,
      lastModified: Date.now(),
    }),
    before: file.size,
    after: blob.size,
  }
}
