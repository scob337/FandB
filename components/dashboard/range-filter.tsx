'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown } from 'lucide-react'

const RANGE_OPTIONS = [
  { value: '7', label: 'آخر 7 أيام' },
  { value: '30', label: 'آخر 30 يوماً' },
  { value: '90', label: 'آخر 90 يوماً' },
]

export function RangeFilter({ value }: { value: number }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return (
    <label className="inline-flex h-8 items-center gap-1.5 rounded-control border border-ui-border px-2.5 text-12-5 text-ui-secondary">
      <select
        className="cursor-pointer appearance-none bg-transparent text-12-5 text-ui-secondary outline-none"
        value={String(value)}
        aria-label="نطاق التاريخ"
        onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString())
          params.set('range', event.target.value)
          router.push(`${pathname}?${params.toString()}`)
        }}
      >
        {RANGE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none text-ui-muted" aria-hidden="true" />
    </label>
  )
}
