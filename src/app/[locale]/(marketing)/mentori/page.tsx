import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { RoleLanding, roleMetadata } from '@/components/role-landing'

// Profila saglabāšana šo lapu atsvaidzina uzreiz (revalidate-paths); diena ir drošības tīkls
export const revalidate = 86400

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/mentori'>): Promise<Metadata> {
  const { locale } = await params
  return roleMetadata('mentori', locale)
}

export default async function Page({ params }: PageProps<'/[locale]/mentori'>) {
  const { locale } = await params
  setRequestLocale(locale)
  return <RoleLanding role="mentori" locale={locale} />
}
