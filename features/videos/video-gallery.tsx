'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Play, X } from 'lucide-react'
import type { PublicVideo } from '@/lib/video'

export type { PublicVideo } from '@/lib/video'

function getEmbedUrl(video: PublicVideo) {
  if (video.youtubeId && /^[a-zA-Z0-9_-]{11}$/.test(video.youtubeId)) {
    return `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`
  }

  if (!video.embedUrl) return null

  try {
    const url = new URL(video.embedUrl)
    if (url.protocol !== 'https:') return null

    if (
      ['youtube.com', 'www.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)
    ) {
      const videoId = url.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{11})$/)?.[1]
        ?? (url.pathname === '/watch' ? url.searchParams.get('v') : null)
      return videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`
        : null
    }

    if (url.hostname === 'youtu.be') {
      const videoId = url.pathname.slice(1)
      return /^[a-zA-Z0-9_-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`
        : null
    }

    if (url.hostname === 'player.vimeo.com' && /^\/video\/\d+$/.test(url.pathname)) {
      return url.toString()
    }
    if (url.hostname === 'vimeo.com' || url.hostname === 'www.vimeo.com') {
      const videoId = url.pathname.match(/^\/(\d+)\/?$/)?.[1]
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null
    }
    return null
  } catch {
    return null
  }
}

function getDirectVideoUrl(video: PublicVideo) {
  if (!video.embedUrl) return null
  try {
    const isRelative = video.embedUrl.startsWith('/') && !video.embedUrl.startsWith('//')
    const url = new URL(video.embedUrl, 'https://media.invalid')
    if (!isRelative && url.protocol !== 'https:') return null
    if (!/\.(mp4|webm|ogg)(?:$|[?#])/i.test(video.embedUrl)) return null
    return isRelative ? video.embedUrl : url.toString()
  } catch {
    return null
  }
}

function formatDuration(duration: number | null) {
  if (!duration || duration <= 0) return null
  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function VideoGallery({
  locale,
  videos,
  compact = false,
  dark = false,
}: {
  locale: 'ar' | 'en'
  videos: PublicVideo[]
  compact?: boolean
  dark?: boolean
}) {
  const isArabic = locale === 'ar'
  const [activeVideo, setActiveVideo] = useState<PublicVideo | null>(null)
  const [isClosing, setIsClosing] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeEmbedUrl = activeVideo ? getEmbedUrl(activeVideo) : null
  const activeDirectUrl = activeVideo ? getDirectVideoUrl(activeVideo) : null

  const closeModal = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setIsClosing(true)
    closeTimer.current = setTimeout(() => {
      setActiveVideo(null)
      setIsClosing(false)
      closeTimer.current = null
    }, 160)
  }, [])

  useEffect(() => {
    if (!activeVideo) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [activeVideo, closeModal])

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current)
    },
    [],
  )

  function openModal(video: PublicVideo) {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = null
    setIsClosing(false)
    setActiveVideo(video)
  }

  if (videos.length === 0) {
    return (
      <p className={`video-empty-state m-0 py-10 px-5 text-center ${dark ? 'text-white/70' : 'text-muted'}`}>
        {isArabic
          ? 'لا توجد مقاطع فيديو منشورة بعد.'
          : 'No videos have been published yet.'}
      </p>
    )
  }

  return (
    <>
      <div
        className={`multimedia-grid grid gap-6${compact ? ' multimedia-grid-compact' : ''}`}
      >
        {videos.map((video) => {
          const canPlay = Boolean(getEmbedUrl(video) || getDirectVideoUrl(video))
          const duration = formatDuration(video.duration)

          return (
            <article key={video.id} className="multimedia-card flex flex-col gap-3">
              <button
                type="button"
                className="video-thumbnail-button relative block w-full aspect-[16_/_9] p-0 overflow-hidden border-0 rounded-radius-6px bg-tone-182b2c bg-image-video-thumbnail-button-linear-gradient-135deg-1-c789cc bg-center bg-cover text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-[0.7]"
                onClick={() => openModal(video)}
                disabled={!canPlay}
                aria-label={`${isArabic ? 'تشغيل الفيديو' : 'Play video'}: ${video.title}`}
                style={
                  video.thumbnailUrl
                    ? {
                        backgroundImage: `url("${video.thumbnailUrl.replaceAll('"', '%22')}")`,
                      }
                    : undefined
                }
              >
                <span className="video-play-overlay absolute inset-0 flex items-center justify-center" aria-hidden="true">
                  <span className="play-circle-icon w-11 h-11 rounded-full flex items-center justify-center shadow-elevation-0-4px-14px-rgba-0-0-0-0--149802 transition-[transform_0.2s]">
                    <Play size={18} fill="currentColor" />
                  </span>
                </span>
                {duration && (
                  <span className="video-duration-pill absolute bottom-scale-10px-933cc7 end-scale-10px-933cc7 py-scale-2px-a0179b px-scale-6px-d6eb23 text-white text-10 font-bold rounded-radius-3px">{duration}</span>
                )}
              </button>
              <h3 className={`multimedia-title m-0 text-15 font-bold leading-normal ${dark ? 'text-tone-f5f2ec' : 'text-tone-182b2c'}`}>{video.title}</h3>
              {video.description && (
                <p className={`video-card-description mt-2 mr-0 mb-0 ml-0 text-13 leading-line-1-7-58e6d3 ${dark ? 'text-white/70' : 'text-ink-soft'}`}>{video.description}</p>
              )}
            </article>
          )
        })}
      </div>

      {activeVideo && typeof document !== 'undefined' && createPortal(
        <div
          className={`video-modal-backdrop fixed z-[9999] inset-0 grid p-6${isClosing ? ' is-closing' : ''}`}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <section
            className="video-modal-panel [width:min(100%,_1000px)] p-4 border border-line rounded-radius-8px bg-paper-strong shadow-elevation-0-20px-70px-rgb-0-0-0-35-97ab0d"
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
          >
            <div className="video-modal-heading flex items-start justify-between gap-4 mb-3">
              <h2>{activeVideo.title}</h2>
              <button
                type="button"
                className="video-modal-close grid w-scale-38px-0d8931 h-scale-38px-0d8931 border border-line rounded-full bg-transparent text-ink cursor-pointer"
                onClick={closeModal}
                aria-label={isArabic ? 'إغلاق الفيديو' : 'Close video'}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            {activeDirectUrl ? (
              <video
                key={activeVideo.id}
                src={activeDirectUrl}
                controls
                autoPlay
                playsInline
                className="video-modal-player"
              />
            ) : activeEmbedUrl ? (
              <iframe
                key={activeVideo.id}
                src={activeEmbedUrl}
                title={activeVideo.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-presentation"
              />
            ) : (
              <p>
                {isArabic
                  ? 'رابط الفيديو غير صالح أو غير مدعوم.'
                  : 'This video URL is invalid or unsupported.'}
              </p>
            )}
            {activeVideo.description && (
              <p className="video-modal-description mt-4 mb-0 text-13 leading-line-1-7-58e6d3">
                {activeVideo.description}
              </p>
            )}
          </section>
        </div>,
        document.body,
      )}
    </>
  )
}
