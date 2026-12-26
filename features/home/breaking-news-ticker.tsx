'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

type BreakingNewsItem = {
  id: string
  title: string
  slug: string
}

const TICK_MS = 3500
const SLIDE_MS = 600
const LINE_HEIGHT = 42

export function BreakingNewsTicker({
  locale,
  label,
  items,
}: {
  locale: 'ar' | 'en'
  label: string
  items: BreakingNewsItem[]
}) {
  const [index, setIndex] = useState(0)
  const [snap, setSnap] = useState(false)
  const snapTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const count = items.length

  useEffect(() => {
    if (count < 2) return
    const intervalId = window.setInterval(() => {
      setIndex((current) => {
        const next = current + 1
        if (next >= count) {
          // Land on the duplicated first item, then snap back invisibly
          if (snapTimer.current) clearTimeout(snapTimer.current)
          snapTimer.current = setTimeout(() => {
            setSnap(true)
            setIndex(0)
            requestAnimationFrame(() => {
              requestAnimationFrame(() => setSnap(false))
            })
          }, SLIDE_MS)
        }
        return next
      })
    }, TICK_MS)
    return () => {
      window.clearInterval(intervalId)
      if (snapTimer.current) clearTimeout(snapTimer.current)
    }
  }, [count])

  if (!count) return null

  // Duplicate the list once so the upward slide loops seamlessly
  const track = [...items, ...items]

  return (
    <div className="breaking-ticker-ribbon">
      <div className="page-container breaking-ticker-inner mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] flex items-center gap-4 min-h-scale-42px-21a814">
        <div className="breaking-badge inline-flex items-center gap-scale-6px-d6eb23 text-white text-10 font-extrabold tracking-tracking-0-08em-f49b91 py-1 px-scale-10px-933cc7 rounded-radius-3px shrink-0">
          <span className="live-dot w-scale-6px-d6eb23 h-scale-6px-d6eb23 bg-white rounded-full" />
          {label}
        </div>
        <div className="breaking-ticker-viewport h-scale-42px-21a814 flex-1 overflow-hidden">
          <div
            className="breaking-ticker-track flex flex-col"
            style={{
              transform: `translateY(-${index * LINE_HEIGHT}px)`,
              transition: snap ? 'none' : `transform ${SLIDE_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
            }}
          >
            {track.map((item, itemIndex) => (
              <Link
                key={`${item.id}-${itemIndex}`}
                href={`/${locale}/article/${item.slug}`}
                className="breaking-text breaking-ticker-link h-scale-42px-21a814 flex items-center text-13 font-semibold overflow-hidden text-ellipsis whitespace-nowrap max-680:text-11"
                aria-live={itemIndex === index ? 'polite' : 'off'}
              >
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
