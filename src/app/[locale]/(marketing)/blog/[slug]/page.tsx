import type { Metadata } from 'next'
import { localePath } from '@/i18n/routing'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowLeft, Eye } from 'lucide-react'
import { CoachAvatar } from '@/components/coach-avatar'
import { LinkButton } from '@/components/link-button'
import { PostViewTracker } from '@/components/post-view-tracker'
import { jsonLdHtml } from '@/lib/json-ld'
import { renderMarkdown, readingMinutes } from '@/lib/markdown'
import { loadPost } from '@/lib/posts'
import { postByline } from '@/lib/post-groups'
import { extractFaq } from '@/lib/post-faq'
import { ogLocale, titleWithBrand } from '@/lib/seo-title'
import { SITE_URL } from '@/lib/supabase/config'

// Diena — raksta publicēšana un labošana atsvaidzina uzreiz (revalidatePublicPages)
// Nedēļa: izmaiņas atsvaidzina revalidateProfile/revalidatePost uzreiz
export const revalidate = 604800

// Būvējam pirmajā apmeklējumā, ne katrā izvietojumā — sk. profila lapu
export async function generateStaticParams(): Promise<{ locale: string; slug: string }[]> {
  return []
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/blog/[slug]'>): Promise<Metadata> {
  const { slug, locale } = await params
  const post = await loadPost(slug)
  const t = await getTranslations('Blog')

  if (!post) return { title: t('notFound') }

  return {
    title: titleWithBrand(post.title),
    description: post.excerpt,
    /*
     * Raksta teksts ir tikai latviski, tāpēc visas trīs adreses norāda
     * uz latviešu versiju un hreflang te nav: tas ir viens raksts, ne
     * trīs tulkojumi. Citādi Google indeksē trīs vienādas lapas.
     */
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      locale: ogLocale(locale),
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: post.author ? [postByline(post.author)!.name] : undefined,
    },
  }
}

const dateFormatter = new Intl.DateTimeFormat('lv-LV', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export default async function PostPage({ params }: PageProps<'/[locale]/blog/[slug]'>) {
  const { slug, locale } = await params
  setRequestLocale(locale)
  const post = await loadPost(slug)
  if (!post) notFound()

  const t = await getTranslations('Blog')
  const html = renderMarkdown(post.content, {
    trustedAuthor: post.author?.is_verified === true,
  })
  const minutes = readingMinutes(post.content)
  const byline = postByline(post.author)

  /*
   * Strukturētie dati — bez tiem Google neredz, ka šis ir raksts ar autoru.
   * Attēls, izdevējs un labošanas datums ir tas, ko Google Article
   * ieteikumos prasa; autors ar saiti uz profilu sasaista rakstu ar
   * cilvēku (E-E-A-T: kurš to raksta un kāpēc viņam var ticēt).
   */
  const postUrl = `${SITE_URL}/blog/${post.slug}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    url: postUrl,
    mainEntityOfPage: postUrl,
    inLanguage: 'lv',
    /*
     * Raksta paša OG bildes adrese satur Next.js ģenerētu piedēkli, ko
     * te nevar zināt, — tāpēc autora foto un vietnes vispārējā bilde.
     */
    image: [
      ...(byline && !byline.isBrand && byline.avatarUrl ? [byline.avatarUrl] : []),
      `${SITE_URL}/${locale}/opengraph-image`,
    ],
    datePublished: post.published_at ?? undefined,
    dateModified: post.updated_at,
    wordCount: post.content.split(/\s+/).filter(Boolean).length,
    /*
     * MentorMe padomiem autors ir pati organizācija (tā pati, kas
     * izdevējs), speciālistu rakstiem cilvēks ar saiti uz profilu.
     */
    author: byline
      ? byline.isBrand || !byline.profilePath
        ? { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: byline.name, url: SITE_URL }
        : {
            '@type': 'Person',
            name: byline.name,
            url: `${SITE_URL}${localePath(locale, byline.profilePath)}`,
          }
      : undefined,
    publisher: { '@id': `${SITE_URL}/#org` },
  }

  /*
   * Rakstu sadaļa "Biežāk uzdotie jautājumi" kļūst arī par FAQPage shēmu.
   * Tieši tādus pārus Google un AI rīki citē kā gatavu atbildi.
   */
  const faq = extractFaq(post.content)
  const faqLd =
    faq.length >= 2
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map(([q, a]) => ({
            '@type': 'Question',
            name: q,
            acceptedAnswer: { '@type': 'Answer', text: a },
          })),
        }
      : null

  return (
    <>
      <PostViewTracker slug={post.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(faqLd ? [jsonLd, faqLd] : jsonLd) }}
      />

      <article className="mx-auto max-w-2xl px-6 py-16">
        <LinkButton
          href="/blog"
          variant="ghost"
          size="sm"
          className="-ml-2 mb-8 gap-1.5 text-mist hover:text-cream"
        >
          <ArrowLeft className="size-3.5" />
          {t('backToBlog')}
        </LinkButton>

        <h1 className="font-display text-3xl leading-tight text-balance sm:text-4xl">
          {post.title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline pb-6 text-sm text-mist">
          {byline && (
            <a
              href={byline.profilePath ?? '/ka-tas-darbojas'}
              className="flex items-center gap-2 transition-colors hover:text-cream"
            >
              <CoachAvatar
                name={byline.name}
                url={byline.avatarUrl}
                px={32}
                className="rounded-full"
              />
              <span className="text-cream">{byline.name}</span>
            </a>
          )}
          {post.published_at && (
            <time dateTime={post.published_at}>
              {dateFormatter.format(new Date(post.published_at))}
            </time>
          )}
          <span>{t('readingTime', { minutes })}</span>
          {post.view_count > 0 && (
            <span className="flex items-center gap-1.5">
              <Eye className="size-3.5" />
              {t('views', { count: post.view_count })}
            </span>
          )}
        </div>

        {/*
          Saturs nāk no lietotāja, tāpēc tas ir izgājis cauri sanitize-html
          renderMarkdown() iekšienē. Neapstrādātu HTML te likt nedrīkst.
        */}
        <div
          className="post-body mt-10"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {byline && (
          <div className="mt-14 flex flex-wrap items-center gap-4 rounded-2xl border border-hairline bg-surface p-6">
            <CoachAvatar
              name={byline.name}
              url={byline.avatarUrl}
              px={56}
              className="rounded-full"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-mist">{t('by')}</p>
              <p className="font-display text-lg">{byline.name}</p>
            </div>
            {/* MentorMe rakstam profila nav: poga ved uz speciālistu sarakstu */}
            <LinkButton
              href={byline.profilePath ?? '/#kouci'}
              variant="outline"
              className="h-10"
            >
              {byline.isBrand ? t('findSpecialist') : t('authorProfile')}
            </LinkButton>
          </div>
        )}
      </article>
    </>
  )
}
