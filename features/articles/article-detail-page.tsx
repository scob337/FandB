'use client'

// Article detail feature — Digital Journal 2-column layout with sidebar and social sharing
import Image from 'next/image'
import Link from 'next/link'
import {
  Clock,
  ArrowUpLeft,
  ArrowUpRight,
  Share2,
  TrendingUp,
} from 'lucide-react'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import type { ArticleListItem, Locale } from '@/lib/types'
import type { PublicAdvertisement } from '@/lib/advertisement-types'
import { AdBanner } from '@/components/ads/ad-banner'

type ArticleDetailProps = {
  locale: Locale
  topAdvertisement: PublicAdvertisement | null
  inlineAdvertisement: PublicAdvertisement | null
  sidebarAdvertisement: PublicAdvertisement | null
  mostReadArticles?: ArticleListItem[]
  article: {
    featuredImage: string | null
    readingTime: number
    publishedAt: string | null
    author: {
      nameAr: string
      nameEn: string
      avatarUrl: string | null
      slug: string
      bio: string | null
    } | null
    translation: {
      title: string
      slug: string
      excerpt: string | null
      contentHtml: string | null
      seoTitle: string | null
      seoDesc: string | null
    }
    categories: Array<{ id: string; slug: string; name: string }>
    tags: Array<{ id: string; slug: string; name: string }>
  }
}

export function ArticleDetailPage({
  locale,
  article,
  mostReadArticles = [],
  topAdvertisement,
  inlineAdvertisement,
  sidebarAdvertisement,
}: ArticleDetailProps) {
  const isArabic = locale === 'ar'
  const { translation, author, categories, tags, featuredImage, readingTime, publishedAt } = article
  const Arrow = isArabic ? ArrowUpLeft : ArrowUpRight
  const authorName = isArabic ? author?.nameAr || author?.nameEn : author?.nameEn || author?.nameAr

  const publishedDate = publishedAt
    ? new Intl.DateTimeFormat(isArabic ? 'ar-SA' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(publishedAt))
    : null

  // Structured Data
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: translation.title,
    description: translation.excerpt ?? undefined,
    image: featuredImage ? [featuredImage] : undefined,
    datePublished: publishedAt ?? undefined,
    author: authorName ? { '@type': 'Person', name: authorName } : undefined,
    publisher: {
      '@type': 'Organization',
      name: "Mal & A'mal",
      logo: { '@type': 'ImageObject', url: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/icon.svg` },
    },
  }

  return (
    <article className="page-container article-layout-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] py-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Top Breadcrumbs */}
      <div className="article-breadcrumbs-row mb-5">
        <Breadcrumbs
          locale={locale}
          items={[
            { label: isArabic ? 'الرئيسية' : 'Home', href: `/${locale}` },
            ...(categories[0]
              ? [{ label: categories[0].name, href: `/${locale}/category/${categories[0].slug}` }]
              : []),
            { label: translation.title },
          ]}
        />
      </div>

      {/* 2-Column Editorial Grid (Digital Journal signature) */}
      <div className="article-grid-two-col grid grid-cols-[minmax(0,_1fr)_340px] gap-12 items-start max-1100:grid-cols-1">
        {/* Main Article Stream (70%) */}
        <div className="article-main-stream min-w-0">
          <AdBanner ad={topAdvertisement} locale={locale} />
          <header className="article-header-block">
            <div className="article-cat-row flex items-center gap-scale-10px-933cc7 mb-4 flex-wrap">
              {categories.map((cat) => (
                <Link key={cat.id} href={`/${locale}/category/${cat.slug}`} className="article-cat-badge py-1 px-3 bg-tone-b20f3a text-white text-caption font-extrabold rounded-radius-3px">
                  {cat.name}
                </Link>
              ))}
              {readingTime > 0 && (
                <span className="article-read-badge inline-flex items-center gap-scale-5px-d176fd text-tone-7c8580 text-caption font-semibold">
                  <Clock size={12} />
                  {readingTime} {isArabic ? 'دقائق للقراءة' : 'min read'}
                </span>
              )}
            </div>

            <h1 className="article-main-headline mt-0 mr-0 mb-4 ml-0 text-tone-b20f3a text-size-clamp-28px-3-4vw-44px-737db9 font-extrabold leading-line-1-3-2afe7d tracking-tracking-0-04em-7e30c1">{translation.title}</h1>

            {translation.excerpt && (
              <p className="article-lead-deck mt-0 mr-0 mb-6 ml-0 text-lg text-tone-45504e leading-line-1-75-86d76f font-medium border-s-4 border-tone-b20f3a ps-4">{translation.excerpt}</p>
            )}

            {/* Author Byline & Social Sharing Strip */}
            <div className="article-byline-strip flex items-center justify-between py-scale-14px-d65225 border-t border-tone-d9d7d0 border-b mb-7 flex-wrap gap-4">
              {(author || publishedDate) && (
                <div className="byline-author-box flex items-center gap-3">
                {author?.avatarUrl ? (
                  <Image
                    src={author.avatarUrl}
                    alt={authorName ?? ''}
                    width={44}
                    height={44}
                    className="byline-avatar-img rounded-full object-cover"
                  />
                ) : author ? (
                  <div className="byline-avatar-placeholder w-11 h-11 rounded-full bg-tone-182b2c text-white flex items-center justify-center font-bold text-lg">
                    {authorName ? authorName[0] : 'M'}
                  </div>
                ) : null}
                <div className="byline-author-info flex flex-col">
                  {author ? (
                    <Link href={`/${locale}/author/${author.slug}`} className="byline-author-name text-sm font-extrabold text-tone-182b2c">
                      {authorName}
                    </Link>
                  ) : null}
                  {publishedDate && <span className="byline-date text-caption text-tone-7c8580 mt-scale-2px-a0179b">{publishedDate}</span>}
                </div>
                </div>
              )}

              {/* Share & Save bar */}
              <div className="article-share-actions flex items-center gap-2">
                <span className="share-label text-caption text-tone-7c8580 font-semibold">{isArabic ? 'مشاركة التحليل:' : 'Share:'}</span>
                <button
                  type="button"
                  className="share-btn share-x w-8 h-8 rounded-full border border-tone-d9d7d0 bg-white flex items-center justify-center text-xs font-extrabold text-tone-182b2c cursor-pointer transition-[all_0.15s] hover:bg-tone-182b2c hover:text-white hover:border-tone-182b2c"
                  title="Share on X"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.open(
                        `https://twitter.com/intent/tweet?text=${encodeURIComponent(translation.title)}&url=${encodeURIComponent(window.location.href)}`,
                        '_blank'
                      )
                    }
                  }}
                >
                  X
                </button>
                <button
                  type="button"
                  className="share-btn share-linkedin w-8 h-8 rounded-full border border-tone-d9d7d0 bg-white flex items-center justify-center text-xs font-extrabold text-tone-182b2c cursor-pointer transition-[all_0.15s] hover:bg-tone-182b2c hover:text-white hover:border-tone-182b2c"
                  title="Share on LinkedIn"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.open(
                        `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                        '_blank'
                      )
                    }
                  }}
                >
                  in
                </button>
                <button
                  type="button"
                  className="share-btn share-copy w-8 h-8 rounded-full border border-tone-d9d7d0 bg-white flex items-center justify-center text-xs font-extrabold text-tone-182b2c cursor-pointer transition-[all_0.15s] hover:bg-tone-182b2c hover:text-white hover:border-tone-182b2c"
                  title={isArabic ? 'نسخ الرابط' : 'Copy link'}
                  onClick={() => {
                    if (typeof navigator !== 'undefined') {
                      navigator.clipboard.writeText(window.location.href)
                      alert(isArabic ? 'تم نسخ الرابط بنجاح' : 'Link copied to clipboard')
                    }
                  }}
                >
                  <Share2 size={13} />
                </button>
              </div>
            </div>
          </header>

          {/* Featured Image with Caption */}
          {featuredImage && (
            <figure className="article-hero-figure mt-0 mr-0 mb-9 ml-0">
              <div className="article-hero-media relative aspect-[16_/_9] bg-tone-ddd8ce rounded-radius-6px overflow-hidden">
                <Image
                  src={featuredImage}
                  alt={translation.title}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 900px) 100vw, 68vw"
                  className="article-hero-img object-cover"
                />
              </div>
            </figure>
          )}

          {/* Article Prose Content */}
          {translation.contentHtml && (
            <div
              className="article-body-prose text-size-17px-157d8a leading-line-1-95-45bbb0 text-tone-192324"
              dangerouslySetInnerHTML={{ __html: translation.contentHtml }}
            />
          )}
          <AdBanner ad={inlineAdvertisement} locale={locale} />

          {/* Tags */}
          {tags.length > 0 && (
            <div className="article-tags-wrap flex items-center gap-scale-10px-933cc7 mt-9 pt-5 border-t border-tone-d9d7d0 flex-wrap">
              <span className="tags-title text-xs font-bold text-tone-182b2c">{isArabic ? 'الوسوم ذات الصلة:' : 'Related Topics:'}</span>
              <div className="tags-list flex gap-2 flex-wrap">
                {tags.map((tag) => (
                  <Link key={tag.id} href={`/${locale}/search?q=${tag.slug}`} className="tag-chip py-1 px-3 bg-tone-ebe8e0 rounded-radius-20px text-tone-45504e text-caption font-semibold transition-[background_0.15s] hover:bg-tone-b20f3a hover:text-white">
                    #{tag.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Author Bio Box at bottom */}
          {author && (
            <div className="article-author-card flex gap-5 p-6 bg-white border border-tone-d9d7d0 rounded-radius-6px mt-9 items-center">
              {author.avatarUrl ? (
                <Image
                  src={author.avatarUrl}
                  alt={authorName ?? ''}
                  width={68}
                  height={68}
                  className="author-bio-avatar rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="author-bio-placeholder w-17 h-17 rounded-full bg-tone-182b2c text-white flex items-center justify-center text-size-26px-a7658f font-bold shrink-0">
                  {authorName ? authorName[0] : 'M'}
                </div>
              )}
              <div className="author-bio-details">
                <span className="author-bio-role block text-10 text-tone-b20f3a font-extrabold tracking-tracking-0-06em-6d6ebe uppercase mb-scale-2px-a0179b">{isArabic ? 'كاتب ومحلل' : 'Contributor & Analyst'}</span>
                <Link href={`/${locale}/author/${author.slug}`} className="author-bio-name text-base font-extrabold text-tone-182b2c">
                  {authorName}
                </Link>
                {author.bio && <p className="author-bio-text mt-scale-6px-d6eb23 mr-0 mb-0 ml-0 text-13 text-tone-56615f leading-line-1-6-469369">{author.bio}</p>}
              </div>
            </div>
          )}

          {/* Back button */}
          <div className="article-bottom-nav mt-9 pt-5">
            <Link href={`/${locale}`} className="back-home-link inline-flex items-center gap-2 text-tone-b20f3a font-bold text-13">
              <Arrow size={14} />
              <span>{isArabic ? 'العودة لصفحة الأخبار الرئيسية' : 'Back to Top News'}</span>
            </Link>
          </div>
        </div>

        {/* Sidebar (30%) - Digital Journal style */}
        <aside className="article-sidebar-col flex flex-col gap-7 sticky top-6 max-1100:static">
          {/* Trending Stories Widget */}
          <div className="sidebar-widget trending-widget bg-white border border-tone-d9d7d0 rounded-radius-6px p-5">
            <div className="widget-header flex items-center gap-2 pb-3 border-b border-b-2 border-tone-182b2c mb-4">
              <TrendingUp size={15} />
              <h3>{isArabic ? 'الأكثر قراءة اليوم' : 'Most Read Today'}</h3>
            </div>
            <div className="widget-items-list flex flex-col gap-scale-14px-d65225">
              {mostReadArticles.map((item, idx) => (
                <div key={item.id} className="sidebar-trending-item flex gap-3 items-start pb-3 border-b border-tone-f0ede6 last:border-b-0 last:pb-0">
                  <span className="sidebar-rank text-lg font-black text-tone-b20f3a font-editorial leading-none shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <span className="sidebar-cat block text-tiny text-tone-7c8580 font-bold mb-scale-3px-7a328e uppercase">
                      {item.categories[0]?.name ?? (isArabic ? 'مال وأعمال' : "Mal & A'mal")}
                    </span>
                    <h4 className="sidebar-story-title m-0 text-13 font-bold leading-line-1-4-a26f83 text-tone-182b2c">
                      <Link href={`/${locale}/article/${item.translation.slug}`}>
                        {item.translation.title}
                      </Link>
                    </h4>
                  </div>
                </div>
              ))}
              {mostReadArticles.length === 0 && (
                <p className="m-0 text-xs text-tone-7c8580">
                  {isArabic ? 'لا توجد مقالات أخرى منشورة حالياً.' : 'No other published articles yet.'}
                </p>
              )}
            </div>
          </div>

          <AdBanner ad={sidebarAdvertisement} locale={locale} />

          {/* Newsletter Box in Sidebar */}
          <div className="sidebar-widget newsletter-sidebar-widget bg-white border border-tone-d9d7d0 rounded-radius-6px p-5">
            <h4>{isArabic ? 'الملخص التنفيذي' : 'The Executive Brief'}</h4>
            <p>{isArabic ? 'تحليلات صفقات الشركات وحركة الأسواق مباشرة إلى بريدك' : 'Daily market movements and deal flows delivered to your inbox.'}</p>
            <form onSubmit={(e) => e.preventDefault()} className="sidebar-newsletter-form flex flex-col gap-2">
              <input
                type="email"
                placeholder={isArabic ? 'بريدك الإلكتروني...' : 'Corporate email...'}
                className="sidebar-input w-full py-scale-9px-22be94 px-3 border border-tone-d9d7d0 rounded-radius-4px text-xs box-border"
              />
              <button type="submit" className="sidebar-submit-btn w-full p-scale-9px-22be94 bg-tone-b20f3a text-white font-bold text-xs border-0 rounded-radius-4px cursor-pointer transition-[background_0.15s] hover:bg-tone-d24a63">
                {isArabic ? 'اشتراك' : 'Subscribe'}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </article>
  )
}
