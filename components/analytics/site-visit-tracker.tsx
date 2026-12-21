'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function SiteVisitTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname) return

    void fetch('/api/v1/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pathname }),
      cache: 'no-store',
    }).then(async (response) => {
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        throw new Error(body?.error?.message ?? 'Failed to record site visit')
      }
    }).catch((error: unknown) => {
      console.error('Failed to record site visit', error)
    })
  }, [pathname])

  return null
}
