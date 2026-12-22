'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { X } from 'lucide-react'
import type { Locale } from '@/lib/types'
import type { PublicAdvertisement } from '@/lib/advertisement-types'

export function AdBanner({
  ad,
  locale,
}: {
  ad: PublicAdvertisement | null
  locale: Locale
}) {
  const title = ad ? ((locale === 'ar' ? ad.titleAr : ad.titleEn) || ad.title) : ''
  const description = ad ? ((locale === 'ar' ? ad.descriptionAr : ad.descriptionEn) || '') : ''
  const buttonText =
    (ad ? (locale === 'ar' ? ad.buttonTextAr : ad.buttonTextEn) : null) ||
    (locale === 'ar' ? 'عرض التفاصيل' : 'View details')
  const [popupOpen, setPopupOpen] = useState(false)

  useEffect(() => {
    if (!ad) return
    if (ad.format !== 'POPUP') return
    const dismissed = window.sessionStorage.getItem(`ad-popup-${ad.id}`)
    if (!dismissed) {
      const timer = window.setTimeout(() => setPopupOpen(true), 600)
      return () => window.clearTimeout(timer)
    }
  }, [ad?.format, ad?.id])

  useEffect(() => {
    if (!popupOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPopupOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [popupOpen])

  function closePopup() {
    if (!ad) return
    window.sessionStorage.setItem(`ad-popup-${ad.id}`, '1')
    setPopupOpen(false)
  }

  if (!ad) return null

  if (ad.format === 'POPUP') {
    if (!popupOpen) return null
    return (
      <div
        className="public-ad-popup-backdrop fixed inset-0 z-[120] grid place-items-center p-5"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) closePopup()
        }}
      >
        <section className="public-ad-popup relative overflow-hidden" role="dialog" aria-modal="true" aria-label={title}>
          <button type="button" className="public-ad-popup-close absolute z-2" onClick={closePopup} aria-label={locale === 'ar' ? 'إغلاق الإعلان' : 'Close advertisement'}>
            <X size={18} />
          </button>
          {ad.imageUrl && (
            <Image src={ad.imageUrl} alt={title} width={900} height={520} unoptimized className="public-ad-popup-image block w-full object-cover" />
          )}
          <div className="public-ad-popup-copy">
            <span className="public-ad-label">{locale === 'ar' ? 'إعلان' : 'ADVERTISEMENT'}</span>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
            {ad.targetUrl ? (
              <a
                className="public-ad-popup-button"
                href={ad.targetUrl}
                target={/^https?:\/\//i.test(ad.targetUrl) ? '_blank' : undefined}
                rel={/^https?:\/\//i.test(ad.targetUrl) ? 'noopener noreferrer sponsored' : undefined}
                onClick={closePopup}
              >
                {buttonText}
              </a>
            ) : null}
          </div>
        </section>
      </div>
    )
  }

  const targetUrl = ad.targetUrl
  const isExternal = targetUrl ? /^https?:\/\//i.test(targetUrl) : false
  const isInternal = targetUrl?.startsWith('/') && !targetUrl.startsWith('//')
  const content = (
    <>
      {ad.imageUrl && (
        <Image
          src={ad.imageUrl}
          alt={title}
          width={1200}
          height={500}
          unoptimized
          className="public-ad-image block w-full max-h-55 object-cover"
        />
      )}
      <span className="public-ad-copy grid gap-scale-6px-d6eb23 py-scale-14px-d65225 px-scale-18px-6d27d5">
        <span className="public-ad-label text-muted text-10 tracking-tracking-0-08em-f49b91">{locale === 'ar' ? 'إعلان' : 'ADVERTISEMENT'}</span>
        <strong>{title}</strong>
        {description && <span className="public-ad-description">{description}</span>}
      </span>
    </>
  )

  return (
    <aside className={`public-ad-slot public-ad-${ad.format.toLowerCase()} my-5 mx-0`} aria-label={locale === 'ar' ? 'إعلان' : 'Advertisement'}>
      {isInternal && targetUrl ? (
        <Link className="public-ad-card grid grid-cols-[minmax(0,_1fr)_auto] items-center gap-4 overflow-hidden border border-line rounded-radius-8px bg-white text-navy no-underline" href={targetUrl}>
          {content}
        </Link>
      ) : isExternal && targetUrl ? (
        <a
          className="public-ad-card grid grid-cols-[minmax(0,_1fr)_auto] items-center gap-4 overflow-hidden border border-line rounded-radius-8px bg-white text-navy no-underline"
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
        >
          {content}
        </a>
      ) : (
        <div className="public-ad-card grid grid-cols-[minmax(0,_1fr)_auto] items-center gap-4 overflow-hidden border border-line rounded-radius-8px bg-white text-navy no-underline">{content}</div>
      )}
    </aside>
  )
}
