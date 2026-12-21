// Pagination component
import Link from 'next/link'
import type { Locale } from '@/lib/types'

type PaginationProps = {
  page: number
  totalPages: number
  baseHref: string
  locale: Locale
}

export function Pagination({ page, totalPages, baseHref, locale }: PaginationProps) {
  if (totalPages <= 1) return null
  const isArabic = locale === 'ar'

  const getHref = (p: number) => `${baseHref}?page=${p}`

  return (
    <nav className="pagination" aria-label={isArabic ? 'الصفحات' : 'Pagination'}>
      {page > 1 && (
        <Link href={getHref(page - 1)} className="pagination-btn">
          {isArabic ? '→ السابق' : '← Previous'}
        </Link>
      )}
      <span className="pagination-info">
        {isArabic ? `${page} / ${totalPages}` : `${page} / ${totalPages}`}
      </span>
      {page < totalPages && (
        <Link href={getHref(page + 1)} className="pagination-btn">
          {isArabic ? '← التالي' : 'Next →'}
        </Link>
      )}
    </nav>
  )
}
