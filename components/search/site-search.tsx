'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Search, X } from 'lucide-react'
import type { ArticleListItem, Locale } from '@/lib/types'

type SiteSearchProps = {
  locale: Locale
  placeholder: string
  mode: 'header' | 'page'
  initialQuery?: string
}

type SuggestionsPayload = {
  data?: {
    items?: ArticleListItem[]
  }
  error?: {
    message?: string
  }
}

export function SiteSearch({
  locale,
  placeholder,
  mode,
  initialQuery = '',
}: SiteSearchProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState(initialQuery)
  const [suggestions, setSuggestions] = useState<ArticleListItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [suggestionError, setSuggestionError] = useState('')
  const [hasTyped, setHasTyped] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const isArabic = locale === 'ar'

  useEffect(() => {
    if (isOpen && mode === 'header') inputRef.current?.focus()
  }, [isOpen, mode])

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2 || (mode === 'page' && !hasTyped)) return

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setSuggestionError('')

      try {
        const params = new URLSearchParams({
          locale,
          search: term,
          pageSize: '5',
        })
        const response = await fetch(`/api/v1/articles?${params}`, {
          signal: controller.signal,
        })
        const payload = (await response.json()) as SuggestionsPayload
        if (!response.ok || !payload.data?.items) {
          throw new Error(
            payload.error?.message ||
              (isArabic ? 'تعذر تحميل اقتراحات البحث' : 'Unable to load search suggestions'),
          )
        }
        setSuggestions(payload.data.items)
      } catch (error) {
        if (controller.signal.aborted) return
        setSuggestions([])
        setSuggestionError(
          error instanceof Error
            ? error.message
            : isArabic
              ? 'تعذر تحميل اقتراحات البحث'
              : 'Unable to load search suggestions',
        )
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }, 220)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [hasTyped, isArabic, locale, mode, query])

  function renderSuggestions() {
    if (query.trim().length < 2 || (mode === 'page' && !hasTyped)) return null

    return (
      <div id="site-search-suggestions" className={`site-search-suggestions${mode === 'header' ? ' site-search-suggestions-header' : ''}`} role="listbox" aria-label={isArabic ? 'اقتراحات البحث' : 'Search suggestions'}>
        {isLoading ? (
          <p className="site-search-suggestion-message" role="status">
            {isArabic ? 'جارٍ البحث...' : 'Searching...'}
          </p>
        ) : suggestionError ? (
          <p className="site-search-suggestion-message site-search-suggestion-error" role="alert">
            {suggestionError}
          </p>
        ) : suggestions.length ? (
          suggestions.map((article) => (
            <Link
              key={article.id}
              href={`/${locale}/article/${article.translation.slug}`}
              className="site-search-suggestion"
              role="option"
              onClick={() => {
                setIsOpen(false)
                setHasTyped(false)
              }}
            >
              <span className="site-search-suggestion-title">{article.translation.title}</span>
              {article.translation.excerpt && (
                <span className="site-search-suggestion-excerpt">{article.translation.excerpt}</span>
              )}
            </Link>
          ))
        ) : (
          <p className="site-search-suggestion-message">
            {isArabic ? 'لا توجد اقتراحات مطابقة' : 'No matching suggestions'}
          </p>
        )}
      </div>
    )
  }

  const searchForm = (
    <form method="GET" action={`/${locale}/search`} className="site-search-form" role="search">
      <input
        ref={inputRef}
        type="search"
        name="q"
        value={query}
        onChange={(event) => {
          const value = event.target.value
          setQuery(value)
          setHasTyped(true)
          setSuggestions([])
          setSuggestionError('')
          setIsLoading(value.trim().length >= 2)
        }}
        placeholder={placeholder}
        aria-label={isArabic ? 'ابحث في المقالات' : 'Search articles'}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={query.trim().length >= 2 && (mode === 'header' ? isOpen : hasTyped)}
        aria-controls="site-search-suggestions"
        autoComplete="off"
        maxLength={100}
      />
      <button
        type="submit"
        className="site-search-submit"
        aria-label={isArabic ? 'عرض نتائج البحث' : 'Show search results'}
        disabled={!query.trim()}
      >
        <Search size={18} aria-hidden="true" />
      </button>
    </form>
  )

  if (mode === 'page') {
    return (
      <div className="site-search site-search-page">
        {searchForm}
        {renderSuggestions()}
      </div>
    )
  }

  return (
    <div className="site-search site-search-header">
      <button
        type="button"
        className="masthead-search-pill inline-flex items-center gap-scale-10px-933cc7 border border-tone-d9d7d0 py-2 px-4 text-tone-7c8580 text-xs transition-[border-color_0.15s,_background_0.15s] min-w-55 hover:bg-white max-w-full border-tone-dedee1 max-768:min-w-11 max-768:w-11 max-768:h-11 max-768:p-0 max-768:justify-center max-768:rounded-full"
        aria-label={isArabic ? 'فتح البحث' : 'Open search'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <X size={17} aria-hidden="true" /> : <Search size={17} aria-hidden="true" />}
        <span>{placeholder}</span>
      </button>
      {isOpen && (
        <div className="site-search-panel">
          {searchForm}
          {renderSuggestions()}
        </div>
      )}
    </div>
  )
}
