import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { CoachAvatar } from '@/components/coach-avatar'
import { LinkButton } from '@/components/link-button'
import { WritePostCta } from '@/components/write-post-cta'
import { listPublishedPosts, type PostSummary } from '@/lib/posts'
import { postByline, splitCommunityPosts } from '@/lib/post-groups'
import { localePath, pageAlternates } from '@/i18n/routing'
import { jsonLdHtml } from '@/lib/json-ld'
import { SITE_URL } from '@/lib/supabase/config'

// Stunda, ne minūte: izmaiņas atsvaidzina revalidatePublicPages() uzreiz
export const revalidate = 86400

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/blog'>): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations('Blog')
  return {
    title: t('title'),
    description: t('metaDescription'),
    // Agrāk '/blog' visām valodām — /en/blog teica "īstā ir latviešu"
    alternates: pageAlternates(locale, '/blog'),
  }
}

const DATE_LOCALES: Record<string, string> = { lv: 'lv-LV', en: 'en-GB', ru: 'ru-RU' }

export default async function BlogPage({
  params,
}: PageProps<'/[locale]/blog'>) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations('Blog')
  // Angliski un krieviski: tulkotie MentorMe raksti un speciālistu raksti oriģinālā
  const posts = await listPublishedPosts(locale)
  const { community, house } = splitCommunityPosts(posts)
  const jsonLd = blogJsonLd(locale, t('title'), t('metaDescription'), [...community, ...house])

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="rule-gold font-display text-4xl sm:text-5xl">
            {t('title')}
          </h1>
          <p className="mt-5 max-w-xl text-mist">{t('lead')}</p>
        </div>
        <WritePostCta />
      </div>

      {posts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-hairline px-6 py-16 text-center">
          <p className="text-mist">{t('empty')}</p>
          <LinkButton
            href="/dashboard/raksti"
            variant="outline"
            className="mt-6 h-10"
          >
            {t('writeOwn')}
          </LinkButton>
        </div>
      ) : (
        <>
          {/*
            Speciālistu raksti pirmie, tad MentorMe padomi. Pēc datuma
            pieci īstu cilvēku raksti pazuda starp 73 padomiem, lai gan
            tieši tie parāda, ka šeit raksta cilvēki ar savu pieredzi.
          */}
          {community.length > 0 && (
            <section className="mt-12">
              <h2 className="font-display text-2xl">{t('communityTitle')}</h2>
              <p className="mt-2 text-sm text-mist">{t('communityLead')}</p>
              <PostList posts={community} locale={locale} />
            </section>
          )}
          <section className="mt-12">
            {community.length > 0 && (
              <h2 className="font-display text-2xl">{t('guidesTitle')}</h2>
            )}
            <PostList posts={house} locale={locale} />
          </section>
        </>
      )}
    </div>
  )
}

/**
 * Blog + ItemList: Google un AI rīki redz, ka /blog ir rakstu saraksts,
 * nevis vienkāršs teksts, un iegūst visu rakstu adreses vienā vietā.
 * Secība tā pati, kas lapā. Speciālista raksts citas valodas blogā ved
 * uz savu oriģinālu (latviešu adresi), tāpat kā saite lapā.
 */
function blogJsonLd(locale: string, name: string, description: string, posts: PostSummary[]) {
  const blogUrl = `${SITE_URL}${localePath(locale, '/blog')}`
  const postUrl = (p: PostSummary) => `${SITE_URL}${localePath(p.lang, `/blog/${p.slug}`)}`
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': `${blogUrl}#blog`,
      name,
      description,
      url: blogUrl,
      inLanguage: locale,
      publisher: { '@id': `${SITE_URL}/#org` },
      isPartOf: { '@id': `${SITE_URL}/#site` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${blogUrl}#raksti`,
      name,
      numberOfItems: posts.length,
      itemListElement: posts.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: postUrl(p),
        name: p.title,
      })),
    },
  ]
}

function PostList({ posts, locale }: { posts: PostSummary[]; locale: string }) {
  const dateFormatter = new Intl.DateTimeFormat(DATE_LOCALES[locale] ?? 'lv-LV', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  return (
    <ul className="mt-6 flex flex-col gap-4">
      {posts.map((post) => {
        const byline = postByline(post.author)
        return (
        <li key={post.id}>
          <article lang={post.lang} className="group relative flex gap-5 rounded-2xl border border-hairline bg-surface p-5 transition-colors hover:border-gold/40">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl leading-snug">
                <Link
                  prefetch={false}
                  href={`/blog/${post.slug}`}
                  className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
                >
                  {post.title}
                </Link>
              </h3>

              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mist">
                {post.excerpt}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-mist">
                {byline && (
                  <span className="flex items-center gap-2">
                    <CoachAvatar
                      name={byline.name}
                      url={byline.avatarUrl}
                      px={24}
                      className="rounded-full"
                    />
                    <span className="text-cream">{byline.name}</span>
                  </span>
                )}
                {/* Speciālista raksts citas valodas blogā: teksts ir latviski */}
                {post.lang !== locale && (
                  <span className="rounded-full border border-hairline px-2 py-0.5 uppercase">
                    {post.lang}
                  </span>
                )}
                {post.published_at && (
                  <time dateTime={post.published_at}>
                    {dateFormatter.format(new Date(post.published_at))}
                  </time>
                )}
              </div>
            </div>
          </article>
        </li>
        )
      })}
    </ul>
  )
}
