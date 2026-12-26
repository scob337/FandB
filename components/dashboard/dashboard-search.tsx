'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

type SearchItem = { id: string; title: string; href: string; meta?: string }
type SearchGroup = { key: string; label: string; items: SearchItem[] }

export function DashboardSearch() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [groups, setGroups] = useState<SearchGroup[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setGroups([])
      setOpen(false)
      setLoading(false)
      return
    }
    setLoading(true)
    const timer = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      try {
        const response = await fetch(`/api/v1/dashboard/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        })
        const body = await response.json().catch(() => null)
        if (!response.ok) throw new Error('search failed')
        setGroups(Array.isArray(body?.data?.groups) ? body.data.groups : [])
        setOpen(true)
      } catch {
        if (!controller.signal.aborted) setGroups([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const goTo = (href: string) => {
    setOpen(false)
    setQuery('')
    setGroups([])
    router.push(href)
  }

  const totalItems = groups.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <div ref={containerRef} className="relative hidden w-full max-w-sm md:block lg:w-72">
      <Search
        size={16}
        className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ui-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => groups.length > 0 && setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
          if (event.key === 'Enter' && groups[0]?.items[0]) goTo(groups[0].items[0].href)
        }}
        placeholder="بحث في المقالات والأقسام والمزيد…"
        aria-label="بحث في لوحة التحكم"
        className="h-9 w-full rounded-full border border-ui-border bg-white ps-10 pe-4 text-13 text-ui-ink outline-none transition-colors placeholder:text-ui-muted focus:border-brand"
      />
      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-card border border-ui-border bg-white shadow-elevation-0-6px-18px-rgba-0-0-0-0--ac912b">
          {loading && totalItems === 0 ? (
            <p className="px-4 py-3 text-13 text-ui-muted">جارٍ البحث…</p>
          ) : totalItems === 0 ? (
            <p className="px-4 py-3 text-13 text-ui-muted">لا توجد نتائج لـ «{query.trim()}»</p>
          ) : (
            groups.map((group) => (
              <div key={group.key}>
                <p className="border-b border-ui-border px-4 pb-1 pt-3 text-11 font-semibold uppercase tracking-label text-ui-muted">
                  {group.label}
                </p>
                <ul className="m-0 list-none p-0">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-13 text-ui-ink transition-colors hover:bg-ui-row-hover"
                        onClick={() => goTo(item.href)}
                      >
                        <span className="min-w-0 truncate font-medium">{item.title}</span>
                        {item.meta && (
                          <span className="shrink-0 text-11 text-ui-muted">{item.meta}</span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
