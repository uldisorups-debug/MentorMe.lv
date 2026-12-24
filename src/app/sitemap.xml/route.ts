import { sitemapEntries, sitemapXml } from '@/lib/sitemap'

/**
 * Apzināti dinamisks, nevis ISR (`revalidate`).
 *
 * Ja /sitemap.xml ir uzģenerēts būvēšanas laikā, Next.js 16 to Vercel
 * nodod kā statisku failu, un tas nemainās līdz nākamajai izvietošanai,
 * lai kāds būtu `revalidate`. Tā 19.–24.12.2026. sitemap trūka visu
 * jauno rakstu. Stundas kešu dod Vercel CDN pēc s-maxage, tāpēc
 * datubāze joprojām netiek aiztikta katrā pieprasījumā.
 */
export const dynamic = 'force-dynamic'

export async function GET() {
  const entries = await sitemapEntries()

  /*
   * Datu slānis kļūdas gadījumā atdod tukšu sarakstu. Sitemap bez
   * rakstiem Google pateiktu, ka to vairs nav, tāpēc labāk kļūda:
   * tad Google patur iepriekšējo versiju un atnāk vēlreiz.
   */
  if (!entries.some((entry) => entry.url.includes('/blog/'))) {
    return new Response('Sitemap īslaicīgi nav pieejams', {
      status: 503,
      headers: { 'Retry-After': '600', 'Cache-Control': 'no-store' },
    })
  }

  return new Response(sitemapXml(entries), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
