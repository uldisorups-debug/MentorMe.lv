import { sitemapEntries, sitemapXml } from '@/lib/sitemap'

export const revalidate = 3600

/**
 * sitemap.xml kā parasts maršruts, nevis Next.js app/sitemap.ts.
 *
 * app/sitemap.ts atbildei Next.js pats pieliek Cache-Control
 * "max-age=0, must-revalidate" bez s-maxage, un tad `revalidate` vērtība
 * atbildē vairs neparādās. Vietnē tas izskatījās tā: pēc pirmās
 * pārbūves sitemap stāvēja kešā 17 stundas bez jaunajiem rakstiem
 * (2026-12-23), kamēr llms.txt ar to pašu `revalidate` atjaunojās.
 *
 * Tāpēc te Cache-Control apzināti nav: to no `revalidate` ieliek Next.js.
 */
export async function GET() {
  return new Response(sitemapXml(await sitemapEntries()), {
    headers: { 'Content-Type': 'application/xml' },
  })
}
