'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type BreakingNewsItem = {
  id: string
  title: string
  slug: string
}

export function BreakingNewsTicker({
  locale,
  label,
  items,
}: {
  locale: 'ar' | 'en'
  label: string
  items: BreakingNewsItem[]
}) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (items.length < 2) return
    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % items.length)
    }, 5000)
    return () => window.clearInterval(intervalId)
  }, [items.length])

  if (!items.length) return null

  const currentItem = items[activeIndex % items.length]

  return (
    <div className="breaking-ticker-ribbon">
      <div className="page-container breaking-ticker-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center gap-4 min-h-scale-42px-21a814">
        <div className="breaking-badge inline-flex items-center gap-scale-6px-d6eb23 text-white text-10 font-extrabold tracking-tracking-0-08em-f49b91 py-1 px-scale-10px-933cc7 rounded-radius-3px shrink-0">
          <span className="live-dot w-scale-6px-d6eb23 h-scale-6px-d6eb23 bg-white rounded-full" />
          {label}
        </div>
        <Link
          key={currentItem.id}
          href={`/${locale}/article/${currentItem.slug}`}
          className="breaking-text breaking-ticker-link m-0 text-13 font-semibold overflow-hidden text-ellipsis whitespace-nowrap"
          aria-live="polite"
        >
          {currentItem.title}
        </Link>
      </div>
    </div>
  )
}
