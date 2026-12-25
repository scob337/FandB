'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { cn } from '@/lib/utils'

export type OpinionSlide = {
  id: string
  title: string
  authorName: string
  authorRole: string
  imageUrl: string
}

export function OpinionSlider({
  opinions,
  locale,
}: {
  opinions: OpinionSlide[]
  locale: 'ar' | 'en'
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = opinions.length
  const isRtl = locale === 'ar'

  const go = useCallback(
    (direction: 1 | -1) => {
      setIndex((current) => (current + direction + count) % count)
    },
    [count],
  )

  useEffect(() => {
    if (paused || count <= 1) return
    const timer = window.setInterval(() => go(1), 6000)
    return () => window.clearInterval(timer)
  }, [paused, count, go])

  if (count === 0) return null

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  return (
    <div
      className="opinion-slider relative overflow-hidden rounded-radius-10px border border-tone-d9d7d0 bg-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="opinion-slider-track flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(${isRtl ? index * 100 : -index * 100}%)` }}
      >
        {opinions.map((opinion) => (
          <article
            key={opinion.id}
            className="opinion-slide w-full shrink-0 p-8 md:p-10"
          >
            <Quote size={28} className="mb-4 text-tone-b20f3a" aria-hidden="true" />
            <h3 className="opinion-slide-title m-0 text-xl font-bold leading-relaxed text-tone-182b2c md:text-2xl">
              {opinion.title}
            </h3>
            <div className="opinion-slide-author mt-6 flex items-center gap-3">
              {opinion.imageUrl ? (
                <Image
                  src={opinion.imageUrl}
                  alt={opinion.authorName}
                  width={44}
                  height={44}
                  className="size-11 rounded-full border-2 border-tone-b20f3a object-cover"
                />
              ) : (
                <span className="grid size-11 place-items-center rounded-full bg-tone-182b2c text-sm font-bold text-white">
                  {opinion.authorName.trim().charAt(0) || '؟'}
                </span>
              )}
              <div>
                <p className="m-0 text-sm font-bold text-tone-182b2c">{opinion.authorName}</p>
                {opinion.authorRole && (
                  <p className="m-0 text-xs text-tone-7c8580">{opinion.authorRole}</p>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            className="opinion-slider-btn absolute top-1/2 -translate-y-1/2 rounded-full border border-tone-d9d7d0 bg-white p-2 text-tone-182b2c shadow-sm transition hover:bg-tone-f0ede6"
            style={{ insetInlineStart: 12 }}
            onClick={() => go(-1)}
            aria-label={isRtl ? 'الرأي التالي' : 'Previous opinion'}
          >
            <PrevIcon size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="opinion-slider-btn absolute top-1/2 -translate-y-1/2 rounded-full border border-tone-d9d7d0 bg-white p-2 text-tone-182b2c shadow-sm transition hover:bg-tone-f0ede6"
            style={{ insetInlineEnd: 12 }}
            onClick={() => go(1)}
            aria-label={isRtl ? 'الرأي السابق' : 'Next opinion'}
          >
            <NextIcon size={18} aria-hidden="true" />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
            {opinions.map((opinion, i) => (
              <button
                key={opinion.id}
                type="button"
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  i === index ? 'w-6 bg-tone-b20f3a' : 'w-1.5 bg-tone-d9d7d0 hover:bg-tone-7c8580',
                )}
                onClick={() => setIndex(i)}
                aria-label={`opinion ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
