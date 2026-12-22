// Search feature page
import { ArticleCard } from '@/components/ui/article-card'
import { Pagination } from '@/components/ui/pagination'
import { EmptyState } from '@/components/ui/states'
import { SiteSearch } from '@/components/search/site-search'
import type { Locale, ArticleListItem, PaginatedResponse } from '@/lib/types'
import { VideoAside } from '@/features/videos/video-aside'
import type { PublicVideo } from '@/lib/video'
import type { VideoAsideSettings } from '@/lib/site-content'

type SearchPageProps = {
  locale: Locale
  query: string
  result: { items: ArticleListItem[]; pagination: PaginatedResponse<ArticleListItem>['pagination'] } | null
  resultError: boolean
  page: number
  videoAsideSettings: VideoAsideSettings
  asideVideos: PublicVideo[]
}

export function SearchPage({
  locale,
  query,
  result,
  resultError,
  page,
  videoAsideSettings,
  asideVideos,
}: SearchPageProps) {
  const isArabic = locale === 'ar'
  const baseHref = `/${locale}/search?q=${encodeURIComponent(query)}`
  const showVideoAside =
    videoAsideSettings.enabled && videoAsideSettings.pages.listing

  return (
    <div className={`page-container search-page mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] grid ${showVideoAside ? 'grid-cols-[minmax(0,_1fr)_340px]' : 'grid-cols-1'} items-start gap-12 max-1100:grid-cols-1`}>
      <div className="min-w-0">
      <section className="search-hero">
        <p className="search-eyebrow">{isArabic ? 'اكتشف محتوى مال وأعمال' : 'DISCOVER MAL & A’MAL'}</p>
        <h1 className="search-title">{isArabic ? 'ابحث في الأخبار والتحليلات' : 'Search news & analysis'}</h1>
        <p className="search-description">
          {isArabic
            ? 'اعثر على المقالات والتقارير الاقتصادية المنشورة في مال وأعمال.'
            : 'Find published business and financial reporting from Mal & A’mal.'}
        </p>
        <SiteSearch
          locale={locale}
          mode="page"
          initialQuery={query}
          placeholder={isArabic ? 'اكتب كلمة أو موضوعاً للبحث...' : 'Enter a keyword or topic...'}
        />
      </section>

      {query ? (
        <div className="search-results-heading">
          <div>
            <span className="search-results-label">{isArabic ? 'نتائج البحث عن' : 'SEARCH RESULTS FOR'}</span>
            <h2>“{query}”</h2>
          </div>
          <span className="search-results-count">
            {result?.pagination.total ?? 0} {isArabic ? 'نتيجة' : 'results'}
          </span>
        </div>
      ) : (
        <p className="search-start-prompt">
          {isArabic ? 'ابدأ بكتابة كلمة مفتاحية لعرض النتائج والاقتراحات.' : 'Enter a keyword to see matching results and suggestions.'}
        </p>
      )}

      {resultError ? (
        <div className="search-empty-state" role="alert">
          <p>
            {isArabic
              ? 'تعذر تحميل نتائج البحث الآن. حاول مرة أخرى بعد قليل.'
              : 'Search results could not be loaded. Please try again shortly.'}
          </p>
        </div>
      ) : result?.items.length ? (
        <>
          <div className="search-results-grid grid grid-cols-3 gap-scale-26px-a7658f max-680:grid-cols-1 max-680:gap-scale-26px-a7658f">
            {result.items.map((article) => (
              <ArticleCard key={article.id} article={article} locale={locale} />
            ))}
          </div>
          <Pagination page={page} totalPages={result.pagination.totalPages} baseHref={baseHref} locale={locale} />
        </>
      ) : query ? (
        <div className="search-empty-state">
          <EmptyState
            locale={locale}
            message={isArabic ? 'لا توجد نتائج مطابقة لهذا البحث' : 'No matching results were found'}
          />
          <p>{isArabic ? 'جرّب كلمة أقصر أو تحقق من طريقة الكتابة.' : 'Try a shorter keyword or check the spelling.'}</p>
        </div>
      ) : null}
      </div>
      {showVideoAside && (
        <VideoAside
          locale={locale}
          title={videoAsideSettings.title[locale]}
          videos={asideVideos}
        />
      )}
    </div>
  )
}
