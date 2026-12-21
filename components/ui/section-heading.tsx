// SectionHeading — reusable bilingual section header
import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react'
import type { Locale } from '@/lib/types'

type SectionHeadingProps = {
  overline?: string
  title: string
  viewAllHref?: string
  viewAllLabel?: string
  locale: Locale
}

export function SectionHeading({ overline, title, viewAllHref, viewAllLabel, locale }: SectionHeadingProps) {
  const Arrow = locale === 'ar' ? ArrowUpLeft : ArrowUpRight
  return (
    <div className="section-heading flex items-end justify-between gap-6 mb-7 max-680:items-end max-680:mb-5">
      <div>
        {overline && <p className="eyebrow section-overline m-0 font-bold uppercase mb-scale-9px-22be94">{overline}</p>}
        <h2>{title}</h2>
      </div>
      {viewAllHref && viewAllLabel && (
        <Link className="text-link section-link inline-flex items-center gap-scale-11px-4bd46d text-accent text-xs font-bold mb-1 max-680:gap-scale-5px-d176fd max-680:text-10" href={viewAllHref}>
          {viewAllLabel}
          <Arrow aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
