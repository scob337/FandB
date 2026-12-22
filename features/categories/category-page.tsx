// Category feature page — Digital Journal editorial layout
import Link from 'next/link'
import Image from 'next/image'
import { Eye } from 'lucide-react'
import { ArticleCard } from '@/components/ui/article-card'
import { Pagination } from '@/components/ui/pagination'
import { EmptyState } from '@/components/ui/states'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import type { Locale, CategoryItem, ArticleListItem, PaginatedResponse } from '@/lib/types'
import { AdSlot } from '@/components/ads/ad-slot'
import { VideoAside } from '@/features/videos/video-aside'
import type { PublicVideo } from '@/lib/video'
import type { VideoAsideSettings } from '@/lib/site-content'

type CategoryPageProps = {
  locale: Locale
  category: CategoryItem
  articlesResult: { items: ArticleListItem[]; pagination: PaginatedResponse<ArticleListItem>['pagination'] } | null
  page: number
  slug: string
  videoAsideSettings: VideoAsideSettings
  asideVideos: PublicVideo[]
}

export function CategoryPage({
  locale,
  category,
  articlesResult,
  page,
  slug,
  videoAsideSettings,
  asideVideos,
}: CategoryPageProps) {
  const isArabic = locale === 'ar'
  const baseHref = `/${locale}/category/${slug}`
  const items = articlesResult?.items || []
  const featuredInCat = items[0]
  const restItems = items.slice(1)
  const showVideoAside =
    videoAsideSettings.enabled && videoAsideSettings.pages.listing

  return (
    <div className="category-layout-page">
      {/* Category Hero Header Banner */}
      <div className="category-hero-banner bg-tone-182b2c text-white py-7 py-9 border-b border-tone-rgba-255-255-255-0-1-536e66">
        {category.bannerImage && (
          <Image
            src={category.bannerImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="category-hero-image object-cover"
          />
        )}
        <div className="category-hero-content page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: isArabic ? 'الرئيسية' : 'Home', href: `/${locale}` },
              { label: category.name },
            ]}
          />
          <div className="category-header-content mt-4">
            <span className="category-tag-pill inline-block py-scale-3px-7a328e px-scale-10px-933cc7 border border-tone-b20f3a text-tone-b20f3a text-size-9-5px-c9817f font-extrabold tracking-tracking-0-08em-f49b91 rounded-radius-12px mb-scale-10px-933cc7">{category.heroEyebrow || (isArabic ? 'قسم تحريري' : 'EDITORIAL SECTION')}</span>
            <h1 className="category-page-title mt-0 mr-0 mb-scale-10px-933cc7 ml-0 text-size-clamp-28px-3-5vw-42px-9708ec font-extrabold tracking-tracking-0-03em-60c858">{category.name}</h1>
            <p className="category-page-desc m-0 text-tone-cfd8d6 text-15 max-w-170 leading-line-1-7-58e6d3">
              {category.description ||
                (isArabic
                  ? `أحدث التحليلات والتقارير الحصرية المتعلقة بقطاع ${category.name} في الأسواق الإقليمية والدولية.`
                  : `Comprehensive news, market intelligence and in-depth reporting on ${category.name}.`)}
            </p>
          </div>
        </div>
      </div>

      <div className={`page-container category-main-grid mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] grid ${showVideoAside ? 'grid-cols-[minmax(0,_1fr)_340px]' : 'grid-cols-1'} gap-12 py-9 py-16 items-start max-1100:grid-cols-1`}>
        {/* Main Content Stream (70%) */}
        <div className="category-content-col">
          {!items.length ? (
            <EmptyState locale={locale} />
          ) : (
            <>
              {/* Featured Major Story in this Category (Digital Journal style) */}
              {featuredInCat && (
                <article className="cat-featured-story bg-white border border-tone-d9d7d0 rounded-radius-6px overflow-hidden mb-8">
                  <Link href={`/${locale}/article/${featuredInCat.translation.slug}`} className="cat-featured-media relative aspect-[16_/_9] bg-tone-ddd8ce block overflow-hidden">
                    <Image
                      src={
                        featuredInCat.featuredImage ||
                        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'
                      }
                      alt={featuredInCat.translation.title}
                      fill
                      loading="eager"
                      fetchPriority="high"
                      sizes="(max-width: 900px) 100vw, 65vw"
                      className="cat-featured-img object-cover transition-[transform_0.4s]"
                    />
                    <span className="cat-featured-badge absolute top-scale-14px-d65225 start-scale-14px-d65225 py-1 px-scale-10px-933cc7 bg-tone-182b2c text-white text-10 font-bold rounded-radius-3px">{category.name}</span>
                  </Link>
                  <div className="cat-featured-body p-6">
                    <h2 className="cat-featured-title mt-0 mr-0 mb-scale-10px-933cc7 ml-0 text-size-22px-42d92f font-extrabold leading-line-1-35-ec0a69">
                      <Link href={`/${locale}/article/${featuredInCat.translation.slug}`}>
                        {featuredInCat.translation.title}
                      </Link>
                    </h2>
                    {featuredInCat.translation.excerpt && (
                      <p className="cat-featured-excerpt mt-0 mr-0 mb-scale-14px-d65225 ml-0 text-tone-56615f text-sm leading-line-1-7-58e6d3">{featuredInCat.translation.excerpt}</p>
                    )}
                    <div className="cat-featured-meta flex items-center gap-2 text-caption text-tone-7c8580">
                      <span className="cat-author-name">
                        {isArabic ? featuredInCat.author?.nameAr || 'هيئة التحرير' : featuredInCat.author?.nameEn || 'Editorial Desk'}
                      </span>
                      <span>•</span>
                      <span className="cat-reading-time">
                        <Eye size={12} />
                        {new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-US').format(featuredInCat.viewCount)} {isArabic ? 'قارئ' : 'readers'}
                      </span>
                    </div>
                  </div>
                </article>
              )}

              {/* Feed Grid for Rest of Articles */}
              <div className="category-feed-grid grid grid-cols-columns-repeat-2-1fr-f073a5 gap-6 max-768:grid-cols-1">
                {restItems.map((article) => (
                  <ArticleCard key={article.id} article={article} locale={locale} />
                ))}
              </div>

              {/* Pagination */}
              {articlesResult && articlesResult.pagination.totalPages > 1 && (
                <div className="category-pagination-wrap mt-10">
                  <Pagination
                    page={page}
                    totalPages={articlesResult.pagination.totalPages}
                    baseHref={baseHref}
                    locale={locale}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* Category Sidebar (30%) */}
        {showVideoAside && (
          <aside className="category-sidebar-col flex flex-col gap-7 max-1100:static">
            <VideoAside
              locale={locale}
              title={videoAsideSettings.title[locale]}
              videos={asideVideos}
            />
            <AdSlot placement="CATEGORY_SIDEBAR" locale={locale} />
          </aside>
        )}
      </div>
    </div>
  )
}
