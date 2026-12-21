// EmptyState & ErrorState
import { FileQuestion, AlertCircle } from 'lucide-react'
import type { Locale } from '@/lib/types'

type EmptyStateProps = {
  locale: Locale
  message?: string
}

export function EmptyState({ locale, message }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <FileQuestion className="empty-state-icon" aria-hidden="true" />
      <p>{message ?? (locale === 'ar' ? 'لا توجد نتائج' : 'No results found')}</p>
    </div>
  )
}

export function ErrorState({ locale, message }: EmptyStateProps) {
  return (
    <div className="error-state">
      <AlertCircle className="error-state-icon" aria-hidden="true" />
      <p>{message ?? (locale === 'ar' ? 'حدث خطأ ما' : 'Something went wrong')}</p>
    </div>
  )
}
