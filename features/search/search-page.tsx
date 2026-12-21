// Search feature page
import { Search } from 'lucide-react'
import { ArticleCard } from '@/components/ui/article-card'
import { Pagination } from '@/components/ui/pagination'
import { EmptyState } from '@/components/ui/states'
import type { Locale, ArticleListItem, PaginatedResponse } from '@/lib/types'

type SearchPageProps = {
  locale: Locale
  query: string
  result: { items: ArticleListItem[]; pagination: PaginatedResponse<ArticleListItem>['pagination'] } | null
  page: number
}

export function SearchPage({ locale, query, result, page }: SearchPageProps) {
  const isArabic = locale === 'ar'
  const baseHref = `/${locale}/search?q=${encodeURIComponent(query)}`

  return (
    <div className="page-container search-page mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
      <h1 className="search-title">
        {isArabic ? 'بحث' : 'Search'}
      </h1>

      <form method="GET" action={`/${locale}/search`} className="search-form" role="search">
        <div className="search-input-wrap">
          <Search className="search-icon" aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder={isArabic ? 'ابحث في مال وأعمال...' : 'Search Mal & A\'mal...'}
            className="search-input"
            aria-label={isArabic ? 'بحث' : 'Search'}
          />
          <button type="submit" className="search-submit">
            {isArabic ? 'بحث' : 'Search'}
          </button>
        </div>
      </form>

      {query && (
        <p className="search-results-count">
          {isArabic
            ? `نتائج البحث عن: "${query}" ${result?.pagination.total ? `(${result.pagination.total})` : ''}`
            : `Results for: "${query}" ${result?.pagination.total ? `(${result.pagination.total})` : ''}`}
        </p>
      )}

      {result?.items.length ? (
        <>
          <div className="latest-grid grid grid-cols-3 gap-scale-26px-a7658f max-680:grid-cols-1 max-680:gap-scale-26px-a7658f">
            {result.items.map((article) => (
              <ArticleCard key={article.id} article={article} locale={locale} />
            ))}
          </div>
          <Pagination page={page} totalPages={result.pagination.totalPages} baseHref={baseHref} locale={locale} />
        </>
      ) : query ? (
        <EmptyState locale={locale} message={isArabic ? 'لا توجد نتائج لهذا البحث' : 'No results found for your search'} />
      ) : null}
    </div>
  )
}
