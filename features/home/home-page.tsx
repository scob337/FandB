// Digital Journal-inspired Editorial Homepage for Mal & A'mal Magazine
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowUpLeft,
  ArrowUpRight,
  Eye,
  Download,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Mail,
} from 'lucide-react'
import type { ArticleListItem, Locale } from '@/lib/types'
import { VideoGallery, type PublicVideo } from '@/features/videos/video-gallery'
import { VideoAside } from '@/features/videos/video-aside'
import type { PublicSiteContent } from '@/lib/site-content'
import type { VideoAsideSettings } from '@/lib/site-content'
import { AdSlot } from '@/components/ads/ad-slot'
import { ArticleCard } from '@/components/ui/article-card'
import { PageBanner } from '@/features/pages/page-banner'

type HomePageProps = {
  locale: Locale
  siteContent: PublicSiteContent
  featuredArticles?: ArticleListItem[]
  latestArticles?: ArticleListItem[]
  breakingNews?: { title: string; slug: string } | null
  videos?: PublicVideo[]
  asideVideos?: PublicVideo[]
  videoAsideSettings: VideoAsideSettings
  categorySections?: Array<{
    id: string
    title: string
    slug: string
    layout: 'grid' | 'split' | 'carousel'
    articles: ArticleListItem[]
  }>
  magazineIssue?: {
    issueNumber: number
    title: string
    coverUrl: string | null
    pdfUrl: string | null
  } | null
}

export function HomePage({
  locale,
  siteContent,
  featuredArticles = [],
  latestArticles = [],
  breakingNews,
  videos = [],
  asideVideos = [],
  videoAsideSettings,
  categorySections = [],
  magazineIssue,
}: HomePageProps) {
  const isArabic = locale === 'ar'
  const copy = {
    breakingLabel: siteContent.copy['home.breakingLabel'][locale],
    topStories: siteContent.copy['home.topStories'][locale],
    editorsPicks: siteContent.copy['home.editorsPicks'][locale],
    marketsSection: siteContent.copy['home.marketsSection'][locale],
    companiesSection: siteContent.copy['home.companiesSection'][locale],
    multimediaSection: siteContent.copy['home.multimediaSection'][locale],
    opinionSection: siteContent.copy['home.opinionSection'][locale],
    magazineBannerTitle: siteContent.copy['home.magazineBannerTitle'][locale],
    magazineBannerSub: siteContent.copy['home.magazineBannerDescription'][locale],
    readIssue: siteContent.copy['home.readIssue'][locale],
    viewAll: siteContent.copy['home.viewAll'][locale],
    contactTitle: siteContent.copy['home.contactTitle'][locale],
    contactSub: siteContent.copy['home.contactDescription'][locale],
    contactButton: siteContent.copy['home.contactButton'][locale],
    readFullAnalysis: siteContent.copy['home.readFullAnalysis'][locale],
    categoryFallback: siteContent.copy['home.categoryFallback'][locale],
    noPublishedArticles: siteContent.copy['home.noPublishedArticles'][locale],
    noPublishedArticlesSection: siteContent.copy['home.noPublishedArticlesSection'][locale],
    archiveButton: siteContent.copy['home.archiveButton'][locale],
    digitalIssues: siteContent.copy['home.digitalIssues'][locale],
    archiveFallback: siteContent.copy['home.archiveFallback'][locale],
    digitalMagazine: siteContent.copy['home.digitalMagazine'][locale],
    contributorLabel: siteContent.copy['home.contributorLabel'][locale],
  }
  const secondaryList = latestArticles.slice(1, 3)
  const pickList = (
    featuredArticles.length ? featuredArticles : latestArticles
  ).slice(0, 4)
  const Arrow = isArabic ? ArrowUpLeft : ArrowUpRight
  const NextIcon = isArabic ? ChevronLeft : ChevronRight
  const showVideoAside =
    videoAsideSettings.enabled && videoAsideSettings.pages.home
  const formatReaders = (count: number) =>
    new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-US').format(count)

  // Primary Lead Story
  const leadArticle = featuredArticles[0] || latestArticles[0]
  const leadTitle =
    leadArticle?.translation.title ??
    siteContent.copy['home.leadTitle'][locale]

  const leadExcerpt =
    leadArticle?.translation.excerpt ??
    siteContent.copy['home.leadDescription'][locale]

  const leadCategory =
    leadArticle?.categories[0]?.name ||
    (isArabic ? 'مال وأعمال' : "MAL & A'MAL")
  const leadHref = leadArticle
    ? `/${locale}/article/${leadArticle.translation.slug}`
    : `/${locale}/search`
  const leadImage = leadArticle?.featuredImage

  return (
    <div className="editorial-home-container">
      <AdSlot placement="HOMEPAGE_POPUP" locale={locale} />
      <PageBanner
        src={siteContent.images.home}
        alt={siteContent.copy['home.topStories'][locale]}
      />
      {/* ─── 1. Breaking News Ticker ─── */}
      {breakingNews && (
        <div className="breaking-ticker-ribbon">
          <div className="page-container breaking-ticker-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center gap-4 min-h-scale-42px-21a814">
            <div className="breaking-badge inline-flex items-center gap-scale-6px-d6eb23 text-white text-10 font-extrabold tracking-tracking-0-08em-f49b91 py-1 px-scale-10px-933cc7 rounded-radius-3px shrink-0">
              <span className="live-dot w-scale-6px-d6eb23 h-scale-6px-d6eb23 bg-white rounded-full" />
              {copy.breakingLabel}
            </div>
            <p className="breaking-text m-0 text-13 font-semibold overflow-hidden text-ellipsis whitespace-nowrap">{breakingNews.title}</p>
          </div>
        </div>
      )}
      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
        <AdSlot placement="HOMEPAGE_HERO" locale={locale} />
      </div>

      {/* ─── 2. Digital Journal Signature Multi-Story Hero Grid ─── */}
      <section
        className="page-container multi-hero-section mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] py-7 py-12"
        aria-label="Top stories"
      >
        <div className={`multi-hero-grid grid max-768:grid-cols-1${showVideoAside ? '' : ' multi-hero-no-aside'}`}>
          {/* Main Lead Feature (Large Left Column) */}
          {leadArticle ? (
            <article className="hero-lead-card relative flex flex-col justify-end overflow-hidden bg-tone-182b2c max-480:[min-height:350px]">
              <Link href={leadHref} className="hero-lead-media absolute inset-0 z-[1]">
                {leadImage && (
                  <Image
                    src={leadImage}
                    alt={leadTitle}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 900px) 100vw, 55vw"
                    className="hero-lead-img object-cover transition-[transform_0.5s_ease]"
                  />
                )}
                <div className="hero-lead-overlay absolute inset-0 pointer-events-none" />
              </Link>
              <div className="hero-lead-content relative z-[2] py-8 px-7 text-white max-480:p-scale-18px-6d27d5">
                <span className="hero-lead-category inline-block py-1 px-scale-10px-933cc7 text-white text-10 font-extrabold tracking-tracking-0-06em-6d6ebe uppercase rounded-radius-3px mb-scale-14px-d65225">{leadCategory}</span>
                <h1 className="hero-lead-title mt-0 mr-0 mb-3 ml-0 text-size-clamp-24px-2-5vw-36px-c255d4 font-extrabold leading-line-1-3-2afe7d text-white tracking-tracking-0-03em-60c858 max-480:text-2xl">
                  <Link href={leadHref}>{leadTitle}</Link>
                </h1>
                <p className="hero-lead-excerpt mt-0 mr-0 mb-5 ml-0 text-tone-cfd8d6 text-sm leading-line-1-7-58e6d3 [max-width:90%] line-clamp-2 overflow-hidden">{leadExcerpt}</p>
                <div className="hero-lead-meta flex items-center justify-between border-t border-tone-rgba-255-255-255-0-15-5771f8 pt-scale-14px-d65225 text-xs">
                  <span className="meta-reading-time inline-flex items-center gap-scale-5px-d176fd text-tone-a7b6b3">
                    <Eye size={13} aria-hidden="true" />
                    {formatReaders(leadArticle.viewCount)} {isArabic ? 'قارئ' : 'readers'}
                  </span>
                  <Link href={leadHref} className="hero-lead-link inline-flex items-center gap-scale-6px-d6eb23 text-tone-b20f3a font-bold text-xs hover:underline">
                    <span>{copy.readFullAnalysis}</span>
                    <Arrow size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <div className="home-no-featured">
              {copy.noPublishedArticles}
            </div>
          )}

          {/* Secondary Stacked Highlights (Middle Column) */}
          <div className="hero-secondary-col flex flex-col gap-5 max-768:grid-cols-columns-1fr-1fr-ead106 max-480:grid-cols-1">
            {secondaryList.map((article) => (
              <article key={article.id} className="secondary-card flex flex-col bg-white overflow-hidden transition-[transform_0.2s,_box-shadow_0.2s] hover:[transform:translateY(-2px)] hover:shadow-elevation-0-6px-18px-rgba-0-0-0-0--ac912b">
                <Link
                  href={`/${locale}/article/${article.translation.slug}`}
                  className="secondary-media relative bg-tone-ddd8ce overflow-hidden max-480:h-50"
                >
                  {article.featuredImage && (
                    <Image
                      src={article.featuredImage}
                      alt={article.translation.title}
                      fill
                      sizes="(max-width: 900px) 100vw, 25vw"
                      className="secondary-img object-cover transition-[transform_0.4s]"
                    />
                  )}
                  <span className="secondary-category-pill absolute bottom-scale-10px-933cc7 start-3 py-scale-3px-7a328e px-2 text-tiny font-bold rounded-radius-3px">
                    {article.categories[0]?.name ??
                      copy.categoryFallback}
                  </span>
                </Link>
                <div className="secondary-content flex flex-col justify-between">
                  <h3 className="secondary-title mt-0 mr-0 mb-scale-10px-933cc7 ml-0 text-15 font-bold leading-line-1-45-2792cf">
                    <Link
                      href={`/${locale}/article/${article.translation.slug}`}
                    >
                      {article.translation.title}
                    </Link>
                  </h3>
                  <div className="secondary-meta flex gap-2 text-10 text-tone-7c8580">
                    <span>
                      <Eye size={12} className="inline" aria-hidden="true" />{' '}
                      {formatReaders(article.viewCount)} {isArabic ? 'قارئ' : 'readers'}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Trending / Top Reads List (Right Column - Digital Journal style) */}
          {showVideoAside && (
            <div className="hero-trending-col">
              <VideoAside
                locale={locale}
                title={videoAsideSettings.title[locale]}
                videos={asideVideos}
              />
              <AdSlot placement="HOMEPAGE_SIDEBAR" locale={locale} />
            </div>
          )}
        </div>
      </section>

      {categorySections.map((section) => (
        <section className="page-container section-block mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] py-10 border-t border-tone-d9d7d0" key={section.id}>
          <div className="editorial-section-header flex items-center justify-between mb-6 border-b border-tone-d7d7da">
            <div className="header-left-title flex items-center gap-scale-10px-933cc7">
              <span className="section-accent-line w-1 rounded-radius-2px" />
              <h2>{section.title}</h2>
            </div>
            <Link href={`/${locale}/category/${section.slug}`} className="section-see-all inline-flex items-center gap-scale-6px-d6eb23 text-xs font-bold">
              {copy.viewAll}
              <NextIcon size={14} />
            </Link>
          </div>
          {section.articles.length ? (
            <div className={
              section.layout === 'carousel'
                ? 'flex gap-5 overflow-x-auto pb-2'
                : section.layout === 'split'
                  ? 'grid grid-cols-2 gap-6 max-768:grid-cols-1'
                  : 'grid grid-cols-2 gap-6 max-768:grid-cols-1'
            }>
              {section.articles.map((article, index) => (
                <div
                  className={section.layout === 'carousel'
                    ? 'min-w-[min(82vw,320px)]'
                    : section.layout === 'split' && index === 0
                      ? 'col-span-2 max-768:col-span-1'
                      : ''}
                  key={article.id}
                >
                  <ArticleCard article={article} locale={locale} />
                </div>
              ))}
            </div>
          ) : (
            <p className="home-category-empty-state">
              {isArabic ? 'لا توجد مقالات منشورة في هذا القسم حالياً.' : 'No published articles in this section yet.'}
            </p>
          )}
        </section>
      ))}

      {/* ─── 3. Editor's Picks Grid (Digital Journal 4-Column Bar) ─── */}
      <section
        className="page-container section-block mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] py-10 border-t border-tone-d9d7d0"
        aria-labelledby="picks-heading"
      >
        <div className="editorial-section-header flex items-center justify-between mb-6 border-b border-tone-d7d7da">
          <div className="header-left-title flex items-center gap-scale-10px-933cc7">
            <span className="section-accent-line w-1 rounded-radius-2px" />
            <h2 id="picks-heading">
              {pickList.length > 0 ? copy.editorsPicks : copy.topStories}
            </h2>
          </div>
          <Link href={`/${locale}/search`} className="section-see-all inline-flex items-center gap-scale-6px-d6eb23 text-xs font-bold transition-[color_0.15s]">
            <span>{copy.viewAll}</span>
            <NextIcon size={14} />
          </Link>
        </div>

        <div className="picks-four-grid grid max-1100:grid-cols-columns-repeat-2-1fr-f073a5 max-768:grid-cols-1 max-480:grid-cols-1">
          {pickList.map((item) => {
            const title = item.translation.title
            const cat =
              item.categories[0]?.name ?? copy.categoryFallback
            const img = item.featuredImage
            const slug = item.translation.slug
            return (
              <article key={item.id} className="pick-card bg-white overflow-hidden flex flex-col">
                <Link
                  href={`/${locale}/article/${slug}`}
                  className="pick-media-wrap relative aspect-[16_/_10] bg-tone-ece8df overflow-hidden h-scale-190px-3391db max-768:h-55"
                >
                  {img && (
                    <Image
                      src={img}
                      alt={title}
                      fill
                      sizes="(max-width: 768px) 100vw, 24vw"
                      className="pick-card-img object-cover transition-[transform_0.4s]"
                    />
                  )}
                  <span className="pick-cat-badge absolute top-scale-10px-933cc7 start-scale-10px-933cc7 py-scale-3px-7a328e px-2 backdrop-blur-[4px] text-white text-tiny font-bold">{cat}</span>
                </Link>
                <div className="pick-body p-4 flex flex-col justify-between">
                  <h3 className="pick-title mt-0 mr-0 mb-3 ml-0 text-15 font-bold leading-line-1-45-2792cf">
                    <Link href={`/${locale}/article/${slug}`}>{title}</Link>
                  </h3>
                  <div className="pick-meta flex items-center gap-scale-6px-d6eb23 text-caption text-tone-7c8580">
                    <Eye size={12} aria-hidden="true" />
                    <span>
                      {formatReaders(item.viewCount)} {isArabic ? 'قارئ' : 'readers'}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
          {pickList.length === 0 && (
            <p>
              {copy.noPublishedArticlesSection}
            </p>
          )}
        </div>
      </section>

      {/* ─── 4. Digital Magazine Print & PDF Showcase ─── */}
      <section className="page-container magazine-feature-banner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] my-11 rounded-radius-10px bg-brand-navy border-0">
        <div className="magazine-banner-inner rounded-radius-8px py-10 px-12 text-white grid grid-cols-[1.4fr_1fr] items-center gap-10 max-1100:grid-cols-1 max-1100:text-center">
          <div className="magazine-banner-text">
            <span className="magazine-badge inline-flex items-center gap-scale-6px-d6eb23 py-1 px-scale-10px-933cc7 border border-tone-b20f3a text-10 font-extrabold rounded-radius-20px mb-4">
              <BookOpen size={13} />
              {magazineIssue
                ? isArabic
                  ? `العدد رقم ${magazineIssue.issueNumber}`
                  : `ISSUE #${magazineIssue.issueNumber}`
                : copy.digitalMagazine}
            </span>
            <h2>{magazineIssue?.title || copy.magazineBannerTitle}</h2>
            <p>{copy.magazineBannerSub}</p>
            <div className="magazine-banner-actions flex items-center gap-4 flex-wrap max-1100:justify-center">
              <a
                href={magazineIssue?.pdfUrl || `/${locale}/magazine`}
                target={magazineIssue?.pdfUrl ? '_blank' : undefined}
                rel={magazineIssue?.pdfUrl ? 'noreferrer' : undefined}
                className="btn-magazine-primary inline-flex items-center gap-2 py-3 px-scale-22px-42d92f text-white text-13 font-bold rounded-radius-6px transition-[background_0.15s] hover:bg-tone-d24a63"
              >
                <Download size={15} />
                <span>{copy.readIssue}</span>
              </a>
              <Link
                href={`/${locale}/magazine`}
                className="btn-magazine-outline text-white text-13 font-semibold py-scale-11px-4bd46d px-5 border border-tone-rgba-255-255-255-0-25-1fcd27 rounded-radius-6px transition-[background_0.15s] border-tone-rgba-255-255-255-0-45-28b516"
              >
                {copy.archiveButton}
              </Link>
            </div>
          </div>
          <div className="magazine-banner-cover">
            <div className="magazine-3d-cover w-55 aspect-[0.72] bg-tone-f5f2ec text-tone-182b2c rounded-radius-4px shadow-elevation-0-16px-36px-rgba-0-0-0-0-0284b7 py-6 px-5 flex flex-col justify-between mx-auto [transform:rotate(-3deg)] transition-[transform_0.3s_ease] hover:[transform:rotate(0deg)_scale(1.03)]">
              <div className="magazine-cover-header flex justify-between text-tiny font-extrabold tracking-widest border-b border-b-2 border-tone-182b2c pb-scale-6px-d6eb23">
                <span>MAL &amp; A&apos;MAL</span>
                <span className="cover-edition-no">
                  {magazineIssue
                    ? `ISSUE #${magazineIssue.issueNumber}`
                    : 'DIGITAL EDITION'}
                </span>
              </div>
              <div
                className="magazine-cover-body"
                style={
                  magazineIssue?.coverUrl
                    ? {
                        backgroundImage: `linear-gradient(180deg, #0002, #000b), url("${magazineIssue.coverUrl}")`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : undefined
                }
              >
                <h3>
                  {magazineIssue?.title ||
                    copy.digitalIssues}
                </h3>
                {!magazineIssue && (
                  <p>
                    {copy.archiveFallback}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 5. Video & Multimedia Showcase (Dark High-Impact Section) ─── */}
      <section className="multimedia-dark-strip py-13">
        <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
          <div className="editorial-section-header dark-header flex items-center justify-between mb-6 border-b border-tone-d7d7da">
            <div className="header-left-title flex items-center gap-scale-10px-933cc7">
              <span className="section-accent-line w-1 rounded-radius-2px" />
              <h2 className="text-white">{copy.multimediaSection}</h2>
            </div>
            <Link
              href={`/${locale}/videos`}
              className="section-see-all dark-link inline-flex items-center gap-scale-6px-d6eb23 text-xs font-bold transition-[color_0.15s]"
            >
              <span>{copy.viewAll}</span>
              <NextIcon size={14} />
            </Link>
          </div>

          <VideoGallery locale={locale} videos={videos} compact />
        </div>
      </section>

      {/* ─── 6. Opinion & Analysis Columnists ─── */}
      {latestArticles.some((article) => article.author) && (
        <section className="page-container section-block mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] py-10 border-t border-tone-d9d7d0">
          <div className="editorial-section-header flex items-center justify-between mb-6 border-b border-tone-d7d7da">
            <div className="header-left-title flex items-center gap-scale-10px-933cc7">
              <span className="section-accent-line w-1 rounded-radius-2px" />
              <h2>{copy.opinionSection}</h2>
            </div>
          </div>

          <div className="opinion-grid grid grid-cols-columns-repeat-3-1fr-64b768 gap-6 max-768:grid-cols-1">
            {latestArticles
              .filter((article) => article.author)
              .slice(0, 3)
              .map((article) => {
                const author = article.author!
                const authorName = isArabic ? author.nameAr : author.nameEn
                return (
                  <article key={article.id} className="opinion-card bg-white border border-tone-d9d7d0 rounded-radius-6px p-6 flex flex-col justify-between">
                    <div className="opinion-author-header flex items-center gap-scale-14px-d65225 mb-scale-18px-6d27d5">
                      {author.avatarUrl && (
                        <Image
                          src={author.avatarUrl}
                          alt={authorName}
                          width={48}
                          height={48}
                          className="opinion-avatar-img rounded-full object-cover border border-2 border-tone-b20f3a"
                        />
                      )}
                      <div>
                        <h3 className="opinion-author-name m-0 text-15 font-extrabold text-tone-182b2c">{authorName}</h3>
                        <p className="opinion-author-role mt-scale-2px-a0179b mr-0 mb-0 ml-0 text-caption text-tone-7c8580">
                          {copy.contributorLabel}
                        </p>
                      </div>
                    </div>
                    <h3 className="opinion-article-title m-0 text-base font-bold leading-normal text-tone-182b2c italic">
                      <Link
                        href={`/${locale}/article/${article.translation.slug}`}
                      >
                        {article.translation.title}
                      </Link>
                    </h3>
                  </article>
                )
              })}
          </div>
        </section>
      )}

      {/* ─── 7. Executive Newsletter Box (Digital Journal style) ─── */}
      <section className="page-container newsletter-box-wrap mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] my-5 my-15">
        <div className="newsletter-card bg-tone-182b2c text-white rounded-radius-8px py-9 px-11 grid grid-cols-[auto_1fr_auto] items-center gap-7 max-768:grid-cols-1 max-768:text-center">
          <div className="newsletter-icon-wrap text-tone-b20f3a">
            <Mail size={28} />
          </div>
          <div className="newsletter-copy">
            <h3>{copy.contactTitle}</h3>
            <p>{copy.contactSub}</p>
          </div>
          <Link href={`/${locale}/contact`} className="newsletter-submit-btn py-scale-11px-4bd46d px-scale-22px-42d92f bg-tone-b20f3a text-white font-bold text-13 border-0 rounded-radius-6px cursor-pointer transition-[background_0.15s] whitespace-nowrap hover:bg-tone-d24a63">
            {copy.contactButton}
          </Link>
        </div>
      </section>
    </div>
  )
}
