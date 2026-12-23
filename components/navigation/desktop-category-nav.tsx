'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import type { Locale, NavItem } from '@/lib/types'

export function DesktopCategoryNav({
  items,
  locale,
}: {
  items: NavItem[]
  locale: Locale
}) {
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isArabic = locale === 'ar'

  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = null
  }

  function scheduleClose(details: HTMLDetailsElement) {
    cancelClose()
    closeTimer.current = setTimeout(() => {
      details.open = false
      closeTimer.current = null
    }, 150)
  }

  return (
    <div className="desktop-nav-items flex items-stretch gap-0 max-768:hidden">
      <Link
        href={`/${locale}`}
        className="editorial-nav-link font-semibold whitespace-nowrap py-3 h-13 inline-flex items-center px-scale-14px-d65225"
      >
        {isArabic ? 'الرئيسية' : 'Home'}
      </Link>
      {items.map((item) =>
        item.children?.length ? (
          <details
            key={item.id}
            className="editorial-nav-dropdown relative flex items-center"
            onMouseEnter={cancelClose}
            onMouseLeave={(event) => scheduleClose(event.currentTarget)}
            onFocus={cancelClose}
            onBlur={(event) => {
              const details = event.currentTarget
              if (!details.contains(event.relatedTarget as Node | null)) {
                scheduleClose(details)
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.currentTarget.open = false
                cancelClose()
                event.currentTarget.querySelector('summary')?.focus()
              }
            }}
          >
            <summary className="editorial-nav-link font-semibold whitespace-nowrap h-13 inline-flex items-center gap-1.5 px-scale-14px-d65225">
              <span>{item.label}</span>
              <ChevronDown className="editorial-nav-chevron" size={14} strokeWidth={2.25} aria-hidden="true" />
            </summary>
            <div className="editorial-nav-menu" role="menu">
              <Link href={item.href} className="editorial-nav-all" role="menuitem">
                {isArabic ? `كل أقسام ${item.label}` : `All ${item.label}`}
              </Link>
              {item.children.map((child) => (
                <Link key={child.id} href={child.href} role="menuitem">
                  {child.label}
                </Link>
              ))}
            </div>
          </details>
        ) : (
          <Link
            key={item.id}
            href={item.href}
            className="editorial-nav-link font-semibold whitespace-nowrap py-3 h-13 inline-flex items-center px-scale-14px-d65225"
          >
            {item.label}
          </Link>
        ),
      )}
    </div>
  )
}
