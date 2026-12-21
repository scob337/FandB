'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/lib/types'
import type { PublicAdvertisement } from '@/lib/advertisement-types'

export function AdBanner({
  ad,
  locale,
}: {
  ad: PublicAdvertisement | null
  locale: Locale
}) {
  if (!ad) return null

  const targetUrl = ad.targetUrl
  const isExternal = targetUrl ? /^https?:\/\//i.test(targetUrl) : false
  const isInternal = targetUrl?.startsWith('/') && !targetUrl.startsWith('//')
  const content = (
    <>
      {ad.imageUrl && (
        <Image
          src={ad.imageUrl}
          alt={ad.title}
          width={1200}
          height={500}
          unoptimized
          className="public-ad-image block w-full max-h-55 object-cover"
        />
      )}
      <span className="public-ad-copy grid gap-scale-6px-d6eb23 py-scale-14px-d65225 px-scale-18px-6d27d5">
        <span className="public-ad-label text-muted text-10 tracking-tracking-0-08em-f49b91">{locale === 'ar' ? 'إعلان' : 'ADVERTISEMENT'}</span>
        <strong>{ad.title}</strong>
      </span>
    </>
  )

  return (
    <aside className="public-ad-slot my-5 mx-0" aria-label={locale === 'ar' ? 'إعلان' : 'Advertisement'}>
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
